export interface ParsedMesh {
    positions: Float32Array;
    normals: Float32Array;
    vertexCount: number;
}

function normalizeVec3(x: number, y: number, z: number): [number, number, number] {
    const len = Math.hypot(x, y, z);
    if (len < 1e-8) return [0, 0, 1];
    return [x / len, y / len, z / len];
}

function computeFaceNormal(
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cy: number, cz: number,
): [number, number, number] {
    const ux = bx - ax;
    const uy = by - ay;
    const uz = bz - az;
    const vx = cx - ax;
    const vy = cy - ay;
    const vz = cz - az;
    return normalizeVec3(
        uy * vz - uz * vy,
        uz * vx - ux * vz,
        ux * vy - uy * vx,
    );
}

function centerAndScale(positions: Float32Array): Float32Array {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
    }

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const maxDim = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 1e-6);
    const scale = 1.65 / maxDim;

    for (let i = 0; i < positions.length; i += 3) {
        positions[i] = (positions[i] - cx) * scale;
        positions[i + 1] = (positions[i + 1] - cy) * scale;
        positions[i + 2] = (positions[i + 2] - cz) * scale;
    }

    return positions;
}

function isBinaryStl(buffer: ArrayBuffer): boolean {
    if (buffer.byteLength < 84) return false;
    const view = new DataView(buffer);
    const triCount = view.getUint32(80, true);
    const expectedSize = 84 + triCount * 50;
    return expectedSize === buffer.byteLength || Math.abs(expectedSize - buffer.byteLength) <= 2;
}

function parseBinaryStl(buffer: ArrayBuffer): ParsedMesh {
    const view = new DataView(buffer);
    const triCount = view.getUint32(80, true);
    const vertexCount = triCount * 3;
    const positions = new Float32Array(vertexCount * 3);
    const normals = new Float32Array(vertexCount * 3);

    for (let i = 0; i < triCount; i++) {
        const base = 84 + i * 50;
        let nx = view.getFloat32(base, true);
        let ny = view.getFloat32(base + 4, true);
        let nz = view.getFloat32(base + 8, true);

        const ax = view.getFloat32(base + 12, true);
        const ay = view.getFloat32(base + 16, true);
        const az = view.getFloat32(base + 20, true);

        const bx = view.getFloat32(base + 24, true);
        const by = view.getFloat32(base + 28, true);
        const bz = view.getFloat32(base + 32, true);

        const cx = view.getFloat32(base + 36, true);
        const cy = view.getFloat32(base + 40, true);
        const cz = view.getFloat32(base + 44, true);

        if (Math.hypot(nx, ny, nz) < 1e-6) {
            [nx, ny, nz] = computeFaceNormal(ax, ay, az, bx, by, bz, cx, cy, cz);
        } else {
            [nx, ny, nz] = normalizeVec3(nx, ny, nz);
        }

        const vOffset = i * 9;
        positions[vOffset] = ax;
        positions[vOffset + 1] = ay;
        positions[vOffset + 2] = az;
        positions[vOffset + 3] = bx;
        positions[vOffset + 4] = by;
        positions[vOffset + 5] = bz;
        positions[vOffset + 6] = cx;
        positions[vOffset + 7] = cy;
        positions[vOffset + 8] = cz;

        for (let k = 0; k < 3; k++) {
            normals[vOffset + k * 3] = nx;
            normals[vOffset + k * 3 + 1] = ny;
            normals[vOffset + k * 3 + 2] = nz;
        }
    }

    return {
        positions: centerAndScale(positions),
        normals,
        vertexCount,
    };
}

function parseAsciiStl(buffer: ArrayBuffer): ParsedMesh {
    const text = new TextDecoder().decode(buffer);
    const posList: number[] = [];
    const normList: number[] = [];
    const vertexRegex = /^\s*vertex\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s+([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)/;

    const lines = text.split(/\r?\n/);
    let triVerts: number[] = [];

    for (const line of lines) {
        const match = vertexRegex.exec(line);
        if (!match) continue;

        triVerts.push(Number(match[1]), Number(match[2]), Number(match[3]));
        if (triVerts.length === 9) {
            const [ax, ay, az, bx, by, bz, cx, cy, cz] = triVerts;
            const [nx, ny, nz] = computeFaceNormal(ax, ay, az, bx, by, bz, cx, cy, cz);
            posList.push(ax, ay, az, bx, by, bz, cx, cy, cz);
            normList.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
            triVerts = [];
        }
    }

    const positions = centerAndScale(new Float32Array(posList));
    const normals = new Float32Array(normList);
    return {
        positions,
        normals,
        vertexCount: positions.length / 3,
    };
}

export function parseStl(buffer: ArrayBuffer): ParsedMesh {
    const mesh = isBinaryStl(buffer) ? parseBinaryStl(buffer) : parseAsciiStl(buffer);
    if (mesh.vertexCount === 0) {
        throw new Error("STL file contains no triangles");
    }
    return mesh;
}
