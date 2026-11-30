"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasToolOffsetMismatch = hasToolOffsetMismatch;
// 工具番号と工具長・径補正番号が異なるか判定する。
function hasToolOffsetMismatch(spindleTool, toolOffset, offsetPrefix) {
    const spindleNumber = Number(spindleTool.match(/^T(\d+)$/i)?.[1]);
    const offsetNumber = Number(toolOffset.match(new RegExp(`^${offsetPrefix}(\\d+)$`, 'i'))?.[1]);
    return Number.isFinite(spindleNumber) &&
        Number.isFinite(offsetNumber) &&
        spindleNumber !== offsetNumber;
}
