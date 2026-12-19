<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { parseStl, type ParsedMesh } from "@/lib/stlLoader";
import { useTheme } from "@/lib/useTheme";

export interface CadViewPreset {
    label: string;
    pitch: number;
    yaw: number;
}

const DEFAULT_VIEWS: CadViewPreset[] = [
    { label: "Isometric", pitch: 0.38, yaw: 0.65 },
    { label: "Front", pitch: 0.06, yaw: 0.0 },
    { label: "Side", pitch: 0.08, yaw: 1.57 },
    { label: "Top 3/4", pitch: 0.72, yaw: 2.35 },
];

const props = withDefaults(
    defineProps<{
        stlUrl: string;
        upAxis?: "z" | "y";
        views?: CadViewPreset[];
        activeViewIndex?: number;
        visible?: boolean;
    }>(),
    {
        upAxis: "y",
        views: undefined,
        activeViewIndex: 0,
        visible: true,
    },
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const status = ref<"loading" | "ready" | "error">("loading");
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

void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewDir);
    if (dot(n, v) < 0.0) n = -n;

    vec3 l1 = normalize(vec3(0.55, 0.75, 0.65));
    vec3 l2 = normalize(vec3(-0.65, -0.25, 0.45));

    float diff1 = max(dot(n, l1), 0.0);
    float diff2 = max(dot(n, l2), 0.0);
    float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.2);
    float shade = clamp(0.32 + diff1 * 0.52 + diff2 * 0.22 + rim * 0.12, 0.0, 1.0);

    gl_FragColor = vec4(uColor * shade, 1.0);
}
`;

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

function shortestAngleDiff(from: number, to: number): number {
    let diff = (to - from) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
}

let cleanupFn: (() => void) | null = null;
let setTargetViewFn: ((index: number) => void) | null = null;
let redrawFn: (() => void) | null = null;

async function initViewer(canvas: HTMLCanvasElement, url: string) {
    cleanupFn?.();
    cleanupFn = null;
    setTargetViewFn = null;
    redrawFn = null;
    status.value = "loading";

    if (!url) {
        status.value = "error";
        return;
    }

    const controller = new AbortController();
    let mesh: ParsedMesh;

    try {
        const res = await fetch(url, { signal: controller.signal });
        const contentType = res.headers.get("content-type") ?? "";
        if (!res.ok || contentType.includes("text/html")) {
            status.value = "error";
            return;
        }
        const buffer = await res.arrayBuffer();
        mesh = parseStl(buffer);
    } catch {
        if (!controller.signal.aborted) status.value = "error";
        return;
    }

    if (controller.signal.aborted) return;

    const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
    });
    if (!gl) {
        status.value = "error";
        return;
    }

    const program = createProgram(gl);
    if (!program) {
        status.value = "error";
        return;
    }

    const posBuffer = gl.createBuffer();
    const normBuffer = gl.createBuffer();
    if (!posBuffer || !normBuffer) {
        status.value = "error";
        return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);

    const aPosition = gl.getAttribLocation(program, "aPosition");
    const aNormal = gl.getAttribLocation(program, "aNormal");
    const uMvp = gl.getUniformLocation(program, "uMvp");
    const uModelView = gl.getUniformLocation(program, "uModelView");
    const uColor = gl.getUniformLocation(program, "uColor");

    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer);
    gl.enableVertexAttribArray(aNormal);
    gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);

    const baseUpRot = props.upAxis === "z" ? mat4RotateX(-Math.PI * 0.5) : mat4RotateX(0);
    const viewList = props.views?.length ? props.views : DEFAULT_VIEWS;
    const initialView = viewList[props.activeViewIndex % viewList.length] ?? viewList[0];

    let currentPitch = initialView.pitch;
    let currentYaw = initialView.yaw;
    let targetPitch = initialView.pitch;
    let targetYaw = initialView.yaw;
    let lastTime = performance.now();
    let rafId = 0;
    let inViewport = true;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    const drawFrame = () => {
        if (!props.visible) return;
        syncSize();
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        const aspect = canvas.width / Math.max(1, canvas.height);
        const proj = mat4Perspective(0.65, aspect, 0.1, 20.0);
        const view = mat4Translate(0, 0, -2.95);
        const orbit = mat4Multiply(mat4RotateX(currentPitch), mat4RotateY(currentYaw));
        const model = mat4Multiply(orbit, baseUpRot);
        const modelView = mat4Multiply(view, model);
        const mvp = mat4Multiply(proj, modelView);

        gl.uniformMatrix4fv(uModelView, false, modelView);
        gl.uniformMatrix4fv(uMvp, false, mvp);

        if (theme.value === "dark") {
            gl.uniform3f(uColor, 0.88, 0.88, 0.88);
        } else {
            gl.uniform3f(uColor, 0.22, 0.22, 0.22);
        }

        gl.drawArrays(gl.TRIANGLES, 0, mesh.vertexCount);
    };

    const tick = (now: number) => {
        if (!inViewport || document.hidden || !props.visible) {
            rafId = 0;
            return;
        }

        const dt = Math.min((now - lastTime) * 0.001, 0.1);
        lastTime = now;

        const pitchDiff = targetPitch - currentPitch;
        const yawDiff = shortestAngleDiff(currentYaw, targetYaw);
        const settleFactor = 1 - Math.exp(-6.5 * dt);

        currentPitch += pitchDiff * settleFactor;
        currentYaw += yawDiff * settleFactor;

        const isSettled = Math.abs(pitchDiff) < 0.0008 && Math.abs(yawDiff) < 0.0008;
        if (isSettled) {
            currentPitch = targetPitch;
            currentYaw = targetYaw;
        }

        drawFrame();

        if (!isSettled && !reduceMotion) {
            rafId = requestAnimationFrame(tick);
        } else {
            rafId = 0;
        }
    };

    const ensureAnimating = () => {
        if (reduceMotion) {
            currentPitch = targetPitch;
            currentYaw = targetYaw;
            drawFrame();
            return;
        }
        if (!rafId && inViewport && !document.hidden && props.visible) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(tick);
        }
    };

    setTargetViewFn = (index: number) => {
        const list = props.views?.length ? props.views : DEFAULT_VIEWS;
        const preset = list[((index % list.length) + list.length) % list.length];
        targetPitch = preset.pitch;
        targetYaw = preset.yaw;
        ensureAnimating();
    };

    redrawFn = () => {
        drawFrame();
    };

    const resizeObserver = new ResizeObserver(() => {
        drawFrame();
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
        (entries) => {
            inViewport = entries[0]?.isIntersecting ?? true;
            if (inViewport) ensureAnimating();
            else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
        },
        { threshold: 0.05 },
    );
    intersectionObserver.observe(canvas);

    const onVisibilityChange = () => {
        if (!document.hidden && inViewport && props.visible) ensureAnimating();
        else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
        }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    status.value = "ready";
    drawFrame();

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
    redrawFn?.();
});

watch(
    () => props.activeViewIndex,
    (idx) => {
        setTargetViewFn?.(idx);
    },
);

watch(
    () => props.visible,
    (isVisible) => {
        if (isVisible) redrawFn?.();
    },
    { flush: "post" },
);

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
    <div class="cad-viewer">
        <canvas ref="canvasRef" class="cad-canvas" :class="{ ready: status === 'ready' }" />
        <span v-if="status === 'loading'" class="cad-status">Loading 3D model…</span>
        <span v-else-if="status === 'error'" class="cad-status">3D model unavailable</span>
    </div>
</template>

<style scoped>
.cad-viewer {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.cad-canvas {
    width: 100%;
    height: 100%;
    display: block;
    opacity: 0;
    transition: opacity 0.35s ease;
}

.cad-canvas.ready {
    opacity: 1;
}

.cad-status {
    position: absolute;
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: var(--text-muted);
    pointer-events: none;
}
</style>
