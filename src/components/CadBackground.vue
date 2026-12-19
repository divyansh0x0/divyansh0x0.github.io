<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { parseStl, type ParsedMesh } from "@/lib/stlLoader";
import { useTheme } from "@/lib/useTheme";

const props = withDefaults(
    defineProps<{
        stlUrl?: string;
        upAxis?: "z" | "y";
    }>(),
    {
        stlUrl: "",
        upAxis: "z",
    },
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const isLoaded = ref(false);
const { theme } = useTheme();

const VERTEX_SHADER = `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat4 uMvp;
uniform mat4 uModelView;
varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
    vec4 mvPos = uModelView * vec4(aPosition, 1.0);
    vNormal = normalize((uModelView * vec4(aNormal, 0.0)).xyz);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = uMvp * vec4(aPosition, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec3 vNormal;
varying vec3 vViewDir;
uniform vec3 uColor;
uniform float uAlpha;

void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    vec3 l1 = normalize(vec3(0.55, 0.75, 0.65));
    vec3 l2 = normalize(vec3(-0.65, -0.25, 0.45));

    float diff1 = max(dot(n, l1), 0.0);
    float diff2 = max(dot(n, l2), 0.0);
    float rim = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.0);
    float shade = clamp(0.32 + diff1 * 0.52 + diff2 * 0.20 + rim * 0.14, 0.0, 1.0);

    gl_FragColor = vec4(uColor * shade, uAlpha);
}
`;

const CAD_VIEWS = [
    { pitch: 0.42, yaw: 0.65 },
    { pitch: 0.08, yaw: 0.02 },
    { pitch: 0.12, yaw: 1.57 },
    { pitch: 0.72, yaw: 2.35 },
    { pitch: 0.36, yaw: 3.95 },
];

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
    const out = new Float32Array(16);
    for (let col = 0; col < 4; col++) {
        for (let row = 0; row < 4; row++) {
            out[col * 4 + row] =
                a[0 * 4 + row] * b[col * 4 + 0] +
                a[1 * 4 + row] * b[col * 4 + 1] +
                a[2 * 4 + row] * b[col * 4 + 2] +
                a[3 * 4 + row] * b[col * 4 + 3];
        }
    }
    return out;
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1.0 / (near - far);
    return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0,
    ]);
}

function mat4RotateX(rad: number): Float32Array {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return new Float32Array([
        1, 0, 0, 0,
        0, c, s, 0,
        0, -s, c, 0,
        0, 0, 0, 1,
    ]);
}

function mat4RotateY(rad: number): Float32Array {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return new Float32Array([
        c, 0, -s, 0,
        0, 1, 0, 0,
        s, 0, c, 0,
        0, 0, 0, 1,
    ]);
}

function mat4Translate(x: number, y: number, z: number): Float32Array {
    return new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        x, y, z, 1,
    ]);
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return null;

    const program = gl.createProgram();
    if (!program) return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
    }
    return program;
}

function sampleViewAngles(elapsedSec: number): { pitch: number; yaw: number } {
    const holdSec = 2.1;
    const transitionSec = 1.7;
    const segmentSec = holdSec + transitionSec;
    const totalViews = CAD_VIEWS.length;

    const cyclePos = (elapsedSec / segmentSec) % totalViews;
    const index = Math.floor(cyclePos);
    const nextIndex = (index + 1) % totalViews;
    const localTime = (cyclePos - index) * segmentSec;

    const from = CAD_VIEWS[index];
    const to = CAD_VIEWS[nextIndex];

    if (localTime <= holdSec) {
        const drift = (localTime / holdSec - 0.5) * 0.08;
        return { pitch: from.pitch, yaw: from.yaw + drift };
    }

    const rawT = (localTime - holdSec) / transitionSec;
    const t = rawT * rawT * (3 - 2 * rawT);

    let yawDiff = to.yaw - from.yaw;
    if (nextIndex === 0) {
        yawDiff = to.yaw + Math.PI * 2 - from.yaw;
    }

    return {
        pitch: from.pitch + (to.pitch - from.pitch) * t,
        yaw: from.yaw + yawDiff * t,
    };
}

let cleanupFn: (() => void) | null = null;
let drawOnceFn: (() => void) | null = null;

async function initViewer(canvas: HTMLCanvasElement, url: string) {
    cleanupFn?.();
    cleanupFn = null;
    drawOnceFn = null;
    isLoaded.value = false;

    if (!url) return;

    const controller = new AbortController();
    let mesh: ParsedMesh;

    try {
        const res = await fetch(url, { signal: controller.signal });
        const contentType = res.headers.get("content-type") ?? "";
        if (!res.ok || contentType.includes("text/html")) return;
        const buffer = await res.arrayBuffer();
        mesh = parseStl(buffer);
    } catch {
        return;
    }

    if (controller.signal.aborted) return;

    const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
    });
    if (!gl) return;

    const program = createProgram(gl);
    if (!program) return;

    const posBuffer = gl.createBuffer();
    const normBuffer = gl.createBuffer();
    if (!posBuffer || !normBuffer) return;

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);

    const aPosition = gl.getAttribLocation(program, "aPosition");
    const aNormal = gl.getAttribLocation(program, "aNormal");
    const uMvp = gl.getUniformLocation(program, "uMvp");
    const uModelView = gl.getUniformLocation(program, "uModelView");
    const uColor = gl.getUniformLocation(program, "uColor");
    const uAlpha = gl.getUniformLocation(program, "uAlpha");

    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
    gl.enableVertexAttribArray(aNormal);
    gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);

    const baseUpRot = props.upAxis === "z" ? mat4RotateX(-Math.PI * 0.5) : mat4RotateX(0);

    const syncSize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
        const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
    };

    let rafId = 0;
    let isVisible = true;
    let startTime = performance.now();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderFrame = (now: number) => {
        syncSize();
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        const elapsedSec = reduceMotion ? 0 : (now - startTime) * 0.001;
        const { pitch, yaw } = sampleViewAngles(elapsedSec);
        const aspect = canvas.width / Math.max(1, canvas.height);

        const proj = mat4Perspective(0.65, aspect, 0.1, 20.0);
        const view = mat4Translate(0, 0, -3.1);
        const orbit = mat4Multiply(mat4RotateX(pitch), mat4RotateY(yaw));
        const model = mat4Multiply(orbit, baseUpRot);
        const modelView = mat4Multiply(view, model);
        const mvp = mat4Multiply(proj, modelView);

        gl.uniformMatrix4fv(uModelView, false, modelView);
        gl.uniformMatrix4fv(uMvp, false, mvp);

        if (theme.value === "dark") {
            gl.uniform3f(uColor, 0.9, 0.9, 0.9);
            gl.uniform1f(uAlpha, 0.24);
        } else {
            gl.uniform3f(uColor, 0.12, 0.12, 0.12);
            gl.uniform1f(uAlpha, 0.18);
        }

        gl.drawArrays(gl.TRIANGLES, 0, mesh.vertexCount);
    };

    drawOnceFn = () => renderFrame(performance.now());

    const loop = (now: number) => {
        if (!isVisible || document.hidden || reduceMotion) {
            rafId = 0;
            return;
        }
        renderFrame(now);
        rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
        if (reduceMotion) {
            renderFrame(performance.now());
            return;
        }
        if (!rafId && isVisible && !document.hidden) {
            startTime = performance.now();
            rafId = requestAnimationFrame(loop);
        }
    };

    const resizeObserver = new ResizeObserver(() => {
        if (reduceMotion || !rafId) {
            renderFrame(performance.now());
        }
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
        (entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
            if (isVisible) startLoop();
            else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        },
        { threshold: 0.05 },
    );
    intersectionObserver.observe(canvas);

    const onVisibilityChange = () => {
        if (!document.hidden && isVisible) startLoop();
        else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
        }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    isLoaded.value = true;
    renderFrame(performance.now());
    startLoop();

    cleanupFn = () => {
        controller.abort();
        if (rafId) cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        gl.deleteBuffer(posBuffer);
        gl.deleteBuffer(normBuffer);
        gl.deleteProgram(program);
    };
}

watch(theme, () => {
    drawOnceFn?.();
});

watch(
    () => [props.stlUrl, props.upAxis],
    () => {
        if (canvasRef.value && props.stlUrl) {
            initViewer(canvasRef.value, props.stlUrl);
        }
    },
);

onMounted(() => {
    if (canvasRef.value && props.stlUrl) {
        initViewer(canvasRef.value, props.stlUrl);
    }
});

onUnmounted(() => {
    cleanupFn?.();
});
</script>

<template>
    <div class="cad-background" aria-hidden="true">
        <canvas ref="canvasRef" class="cad-canvas" :class="{ loaded: isLoaded }" />
    </div>
</template>

<style scoped>
.cad-background {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    display: flex;
    justify-content: flex-end;
    align-items: center;
}

.cad-canvas {
    width: 52%;
    height: 100%;
    opacity: 0;
    transition: opacity 0.6s ease;
}

.cad-canvas.loaded {
    opacity: 1;
}

@media (max-width: 768px) {
    .cad-background {
        justify-content: center;
    }

    .cad-canvas {
        width: 100%;
        opacity: 0;
    }

    .cad-canvas.loaded {
        opacity: 0.65;
    }
}
</style>
