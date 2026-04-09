(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/lib/aptos.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "APTOS_NETWORK",
    ()=>APTOS_NETWORK,
    "MODULE_ADDRESS",
    ()=>MODULE_ADDRESS,
    "aptos",
    ()=>aptos,
    "buildStoreProofPayload",
    ()=>buildStoreProofPayload,
    "buildVerifyProofPayload",
    ()=>buildVerifyProofPayload,
    "getProofCount",
    ()=>getProofCount,
    "getProofOnChain",
    ()=>getProofOnChain,
    "verifyHashOnChain",
    ()=>verifyHashOnChain
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Aptos on-chain helpers for ProofDrop.
 *
 * Uses the @aptos-labs/ts-sdk to build transaction payloads
 * that interact with the proofdrop::proof_store module.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$ts$2d$sdk$2f$dist$2f$esm$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@aptos-labs/ts-sdk/dist/esm/index.mjs [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$ts$2d$sdk$2f$dist$2f$esm$2f$chunk$2d$ZSO5R7FV$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Fe__as__Aptos$3e$__ = __turbopack_context__.i("[project]/node_modules/@aptos-labs/ts-sdk/dist/esm/chunk-ZSO5R7FV.mjs [app-client] (ecmascript) <export Fe as Aptos>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$ts$2d$sdk$2f$dist$2f$esm$2f$chunk$2d$NCKJ7X57$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__a__as__AptosConfig$3e$__ = __turbopack_context__.i("[project]/node_modules/@aptos-labs/ts-sdk/dist/esm/chunk-NCKJ7X57.mjs [app-client] (ecmascript) <export a as AptosConfig>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$ts$2d$sdk$2f$dist$2f$esm$2f$chunk$2d$P5HCJN3A$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__f__as__Network$3e$__ = __turbopack_context__.i("[project]/node_modules/@aptos-labs/ts-sdk/dist/esm/chunk-P5HCJN3A.mjs [app-client] (ecmascript) <export f as Network>");
;
const APTOS_NETWORK = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$ts$2d$sdk$2f$dist$2f$esm$2f$chunk$2d$P5HCJN3A$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__f__as__Network$3e$__["Network"].TESTNET;
const MODULE_ADDRESS = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_MODULE_ADDRESS ?? "0x0"; // placeholder — update after `aptos move publish`
const config = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$ts$2d$sdk$2f$dist$2f$esm$2f$chunk$2d$NCKJ7X57$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__a__as__AptosConfig$3e$__["AptosConfig"]({
    network: APTOS_NETWORK
});
const aptos = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$ts$2d$sdk$2f$dist$2f$esm$2f$chunk$2d$ZSO5R7FV$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Fe__as__Aptos$3e$__["Aptos"](config);
function buildStoreProofPayload(proofId, fileName, fileSize, hash) {
    return {
        function: `${MODULE_ADDRESS}::proof_store::store_proof`,
        functionArguments: [
            proofId,
            fileName,
            fileSize,
            hash
        ]
    };
}
function buildVerifyProofPayload(ownerAddress, proofId, hash) {
    return {
        function: `${MODULE_ADDRESS}::proof_store::verify_proof`,
        functionArguments: [
            ownerAddress,
            proofId,
            hash
        ]
    };
}
async function getProofOnChain(ownerAddress, proofId) {
    try {
        const result = await aptos.view({
            payload: {
                function: `${MODULE_ADDRESS}::proof_store::get_proof`,
                functionArguments: [
                    ownerAddress,
                    proofId
                ]
            }
        });
        // View returns a tuple: (file_name, file_size, hash, timestamp, owner)
        const [fileName, fileSize, hash, timestamp, owner] = result;
        return {
            fileName,
            fileSize: Number(fileSize),
            hash,
            timestamp: Number(timestamp),
            owner
        };
    } catch  {
        return null;
    }
}
async function verifyHashOnChain(ownerAddress, proofId, hash) {
    try {
        const result = await aptos.view({
            payload: {
                function: `${MODULE_ADDRESS}::proof_store::verify_hash`,
                functionArguments: [
                    ownerAddress,
                    proofId,
                    hash
                ]
            }
        });
        return result[0];
    } catch  {
        return false;
    }
}
async function getProofCount(ownerAddress) {
    try {
        const result = await aptos.view({
            payload: {
                function: `${MODULE_ADDRESS}::proof_store::get_proof_count`,
                functionArguments: [
                    ownerAddress
                ]
            }
        });
        return Number(result[0]);
    } catch  {
        return 0;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/context/WalletProvider.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>WalletProvider
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$wallet$2d$adapter$2d$react$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@aptos-labs/wallet-adapter-react/dist/index.mjs [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$aptos$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/aptos.ts [app-client] (ecmascript)");
"use client";
;
;
;
function WalletProvider({ children }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$aptos$2d$labs$2f$wallet$2d$adapter$2d$react$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["AptosWalletAdapterProvider"], {
        autoConnect: true,
        dappConfig: {
            network: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$aptos$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["APTOS_NETWORK"],
            aptosApiKeys: {}
        },
        onError: (error)=>{
            console.warn("[Wallet]", error);
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/WalletProvider.tsx",
        lineNumber: 9,
        columnNumber: 5
    }, this);
}
_c = WalletProvider;
var _c;
__turbopack_context__.k.register(_c, "WalletProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_02f6c2h._.js.map