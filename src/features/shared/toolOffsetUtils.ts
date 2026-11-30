// 工具番号と工具長・径補正番号が異なるか判定する。
export function hasToolOffsetMismatch(
    spindleTool: string,
    toolOffset: string,
    offsetPrefix: 'H' | 'D'
): boolean {
    const spindleNumber = Number(spindleTool.match(/^T(\d+)$/i)?.[1]);
    const offsetNumber = Number(toolOffset.match(new RegExp(`^${offsetPrefix}(\\d+)$`, 'i'))?.[1]);
    return Number.isFinite(spindleNumber) &&
        Number.isFinite(offsetNumber) &&
        spindleNumber !== offsetNumber;
}
