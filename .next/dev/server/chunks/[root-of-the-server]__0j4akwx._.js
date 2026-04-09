module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/src/lib/shelby.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getBlob",
    ()=>getBlob,
    "uploadBlob",
    ()=>uploadBlob
]);
/**
 * Shelby API client for blob storage.
 *
 * Docs:
 *   Upload — PUT  /v1/blobs/{account}/{blobName}
 *   Get    — GET  /v1/blobs/{account}/{blobName}
 */ // const SHELBY_BASE_URL = "https://api.shelbynet.shelby.xyz/shelby";
const SHELBY_BASE_URL = "http://localhost:9090"; // Localhost Shelby instance
/** Default account used for storing proofs. Override via env var if needed. */ const SHELBY_ACCOUNT = process.env.SHELBY_ACCOUNT ?? "proofdrop";
async function uploadBlob(blobName, data) {
    const url = `${SHELBY_BASE_URL}/v1/blobs/${SHELBY_ACCOUNT}/${blobName}`;
    const body = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
    const res = await fetch(url, {
        method: "PUT",
        headers: {
            "Content-Length": String(body.byteLength)
        },
        body
    });
    if (res.status === 204 || res.ok) {
        return true;
    }
    const text = await res.text().catch(()=>"");
    throw new Error(`Shelby uploadBlob failed (${res.status}): ${text || res.statusText}`);
}
async function getBlob(blobName) {
    const url = `${SHELBY_BASE_URL}/v1/blobs/${SHELBY_ACCOUNT}/${blobName}`;
    const res = await fetch(url, {
        method: "GET"
    });
    if (res.status === 404) return null;
    if (!res.ok) {
        const text = await res.text().catch(()=>"");
        throw new Error(`Shelby getBlob failed (${res.status}): ${text || res.statusText}`);
    }
    return res.text();
}
}),
"[project]/src/lib/store.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getAllProofs",
    ()=>getAllProofs,
    "getProofById",
    ()=>getProofById,
    "saveProof",
    ()=>saveProof,
    "updateProof",
    ()=>updateProof,
    "verifyProof",
    ()=>verifyProof
]);
/**
 * Proof store — local in-memory index + best-effort Shelby blob backup.
 *
 * Each proof is stored locally AND uploaded to Shelby as a JSON blob at:
 *   /proofdrop/proofs/{proofId}
 *
 * Shelby is best-effort: if the upload or fetch fails, we fall back to local.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$shelby$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/shelby.ts [app-route] (ecmascript)");
;
// In-memory index (primary store)
const proofIndex = new Map();
/** Build the Shelby blob name for a proof. */ function blobName(id) {
    return `proofs/${id}`;
}
async function saveProof(data) {
    const proof = {
        ...data,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString()
    };
    // Always save locally first
    proofIndex.set(proof.id, proof);
    // Best-effort: persist to Shelby
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$shelby$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["uploadBlob"])(blobName(proof.id), JSON.stringify(proof));
    } catch (err) {
        console.warn("[Shelby] upload failed (non-fatal):", err);
    }
    return proof;
}
function updateProof(id, patch) {
    const existing = proofIndex.get(id);
    if (!existing) return undefined;
    const updated = {
        ...existing,
        ...patch
    };
    proofIndex.set(id, updated);
    return updated;
}
function getAllProofs() {
    return Array.from(proofIndex.values()).sort((a, b)=>new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}
async function getProofById(id) {
    const local = proofIndex.get(id);
    if (local) return local;
    // Fallback: try Shelby
    try {
        const raw = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$shelby$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getBlob"])(blobName(id));
        if (!raw) return undefined;
        const proof = JSON.parse(raw);
        proofIndex.set(proof.id, proof);
        return proof;
    } catch  {
        return undefined;
    }
}
async function verifyProof(id, hash) {
    const proof = await getProofById(id);
    if (!proof) return {
        verified: false
    };
    return {
        verified: proof.hash === hash,
        proof
    };
}
}),
"[project]/src/app/api/proofs/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "PATCH",
    ()=>PATCH,
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/store.ts [app-route] (ecmascript)");
;
;
async function POST(req) {
    try {
        const body = await req.json();
        const { fileName, fileSize, hash } = body;
        if (!fileName || !fileSize || !hash) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "fileName, fileSize, and hash are required"
            }, {
                status: 400
            });
        }
        const proof = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["saveProof"])({
            fileName,
            fileSize,
            hash
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(proof, {
            status: 201
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Invalid request body";
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: message
        }, {
            status: 400
        });
    }
}
async function PATCH(req) {
    try {
        const body = await req.json();
        const { id, txHash } = body;
        if (!id) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "id is required"
            }, {
                status: 400
            });
        }
        const updated = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateProof"])(id, {
            txHash
        });
        if (!updated) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Proof not found"
            }, {
                status: 404
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(updated);
    } catch (err) {
        const message = err instanceof Error ? err.message : "Invalid request body";
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: message
        }, {
            status: 400
        });
    }
}
async function GET() {
    const proofs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAllProofs"])();
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(proofs);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0j4akwx._.js.map