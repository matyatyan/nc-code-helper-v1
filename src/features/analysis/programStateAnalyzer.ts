import * as vscode from 'vscode';
import { createNcCodeSequenceMatcher } from '../shared/utils';
import {
    evaluateMacroExpression,
    extractNcWords,
    isMacroCallLine,
    resolveMacroValue,
    stripNcComments,
    updateMacroVariablesFromLine
} from '../shared/macroExpression';

// NC プログラムの指定位置で有効な座標系・軸・工具・加工条件。
export interface ProgramState {
    coordinateSystem: string;
    axisA: string;
    axisB: string;
    axisC: string;
    axisX: string;
    axisY: string;
    axisZ: string;
    spindleTool: string;
    toolLengthOffset: string;
    toolDiameterOffset: string;
    magazineTool: string;
    feedrate: string;
    feedrateUnit: string;
    spindleSpeed: string;
}

// 対応する値がまだ検出されていない場合に表示する初期状態。
export const emptyProgramState: ProgramState = {
    coordinateSystem: '未検出',
    axisA: '未検出',
    axisB: '未検出',
    axisC: '未検出',
    axisX: '未検出',
    axisY: '未検出',
    axisZ: '未検出',
    spindleTool: '未検出',
    toolLengthOffset: '未検出',
    toolDiameterOffset: '未検出',
    magazineTool: '未検出',
    feedrate: '未検出',
    feedrateUnit: 'mm/min',
    spindleSpeed: '未検出'
};

// 整数形式の軸値に小数点以下の .0 を補い、表示形式を揃える。
function formatLinearAxisValue(value: string): string {
    return /^[+-]?\d+$/.test(value) ? `${value}.0` : value;
}

// 変数未定義(#xxx が未代入)の場合は 0 として計算する版。
// 座標系オフセット(G10 等)で「マクロが入っていなければ0扱い」にする要件用。
function evaluateMacroExpressionWithZeroDefaults(expression: string, variables: Map<number, number>): number | undefined {
    const vars = new Map<number, number>(variables);
    const matches = expression.matchAll(/#(\d+)/g);
    for (const m of matches) {
        const n = Number(m[1]);
        if (!vars.has(n)) {
            vars.set(n, 0);
        }
    }
    return evaluateMacroExpression(expression, vars);
}
// IF[...] THEN #... の条件付き代入を評価し、処理対象なら変数マップを更新する。
function updateConditionalMacroAssignment(line: string, variables: Map<number, number>): boolean {
    const uncommentedLine = stripNcComments(line);
    const isConditionalThen = /^\s*IF\s*\[.*\]\s*THEN\b/i.test(uncommentedLine) &&
        /#\d+\s*=/.test(uncommentedLine);
    if (!isConditionalThen) {
        return false;
    }

    const assignment = /^\s*IF\s*\[\s*(.*?)\s*\]\s*THEN\s*#(\d+)\s*=\s*(.*?)\s*$/i.exec(uncommentedLine);
    const condition = assignment && /^\s*(.*?)\s*(EQ|NE|GT|LT|GE|LE)\s*(.*?)\s*$/i.exec(assignment[1]);
    if (!assignment || !condition) {
        return true;
    }

    const left = evaluateMacroExpression(condition[1], variables);
    const right = evaluateMacroExpression(condition[3], variables);
    const assignedValue = evaluateMacroExpression(assignment[3], variables);
    if (left === undefined || right === undefined || assignedValue === undefined) {
        return true;
    }

    const conditionMet = (() => {
        switch (condition[2].toUpperCase()) {
            case 'EQ': return left === right;
            case 'NE': return left !== right;
            case 'GT': return left > right;
            case 'LT': return left < right;
            case 'GE': return left >= right;
            case 'LE': return left <= right;
            default: return false;
        }
    })();
    if (conditionMet) {
        variables.set(Number(assignment[2]), assignedValue);
    }
    return true;
}

export function getProgramState(document: vscode.TextDocument, position: vscode.Position, toolChangeCodes: string[] = ['M06', 'M6']): ProgramState {
    return getProgramStates(document, position.line, toolChangeCodes)[position.line] ?? { ...emptyProgramState };
}

// ドキュメントの先頭から指定行までのプログラム状態を順に返す。
export function getProgramStates(document: vscode.TextDocument, throughLine = document.lineCount - 1, toolChangeCodes: string[] = ['M06', 'M6']): ProgramState[] {
    const state: ProgramState = { ...emptyProgramState };
    const states: ProgramState[] = [];
    let axisA: string | undefined;
    let axisB: string | undefined;
    let axisC: string | undefined;
    let axisX: string | undefined;
    let axisY: string | undefined;
    let axisZ: string | undefined;
    let requestedTool: string | undefined;
    let spindleTool: string | undefined;
    let magazineTool: string | undefined;
    let coordinateSystemParameter: string | undefined;
    let toolLengthCompensationActive = false;
    let toolLengthOffset: string | undefined;
    let toolLengthCompensationCancelled = false;
    let toolDiameterCompensationActive = false;
    let toolDiameterOffset: string | undefined;
    let toolDiameterCompensationCancelled = false;
    const macroVariables = new Map<number, number>();
    const coordinateSystemOffsets = new Map<string, { x?: number; y?: number; z?: number }>();
    const toolChangeMatcher = createNcCodeSequenceMatcher(toolChangeCodes);

    for (let lineNumber = 0; lineNumber <= throughLine; lineNumber++) {
        const line = document.lineAt(lineNumber).text;
        const source = line;
        if (/(?:^|[^A-Z])O\d+/i.test(source.replace(/\([^)]*(?:\)|$)/g, '').split(';', 1)[0])) {
            macroVariables.clear();
            coordinateSystemOffsets.clear();
        }
        const isConditionalAssignment = updateConditionalMacroAssignment(source, macroVariables);
        const codeText = stripNcComments(source);
        const isToolChangeLine = toolChangeMatcher(codeText);
        const code = (isMacroCallLine(source) && !isToolChangeLine) || isConditionalAssignment
            ? ''
            : updateMacroVariablesFromLine(source, macroVariables);
        const words = extractNcWords(code, 'GMTLFHSDPABCXYZ');
        // G10 による座標系オフセット設定を追跡（同一O番内のみ）
        // 例: G10 L2 P1 X... Y... Z...  -> G54
        //     G10 L20 P1 X...           -> G54.1 P1
        const isG10 = words.some(w => w.letter === 'G' && /^10(?:\.0)?$/i.test(w.value));
        if (isG10) {
            const lWord = words.find(w => w.letter === 'L');
            const pWord = words.find(w => w.letter === 'P');

            const lVal = lWord ? evaluateMacroExpressionWithZeroDefaults(lWord.value, macroVariables) : undefined;
            const pVal = pWord ? evaluateMacroExpressionWithZeroDefaults(pWord.value, macroVariables) : undefined;
            const pInt = pVal !== undefined ? Math.trunc(pVal) : undefined;

            const key = (() => {
                if (pInt === undefined || pInt <= 0) return undefined;
                if (lVal !== undefined && Math.abs(lVal - 2) < 1e-9) {
                    if (pInt >= 1 && pInt <= 6) return `G${53 + pInt}`; // P1..6 => G54..G59
                    return `G54.1 P${pInt}`; // 拡張側も許容
                }
                if (lVal !== undefined && Math.abs(lVal - 20) < 1e-9) {
                    return `G54.1 P${pInt}`;
                }
                return undefined;
            })();

            if (key) {
                const existing = coordinateSystemOffsets.get(key) ?? {};

                const xWord = words.find(w => w.letter === 'X');
                const yWord = words.find(w => w.letter === 'Y');
                const zWord = words.find(w => w.letter === 'Z');

                const xOff = xWord ? evaluateMacroExpressionWithZeroDefaults(xWord.value, macroVariables) : undefined;
                const yOff = yWord ? evaluateMacroExpressionWithZeroDefaults(yWord.value, macroVariables) : undefined;
                const zOff = zWord ? evaluateMacroExpressionWithZeroDefaults(zWord.value, macroVariables) : undefined;

                coordinateSystemOffsets.set(key, {
                    ...existing,
                    ...(xOff !== undefined ? { x: xOff } : {}),
                    ...(yOff !== undefined ? { y: yOff } : {}),
                    ...(zOff !== undefined ? { z: zOff } : {})
                });
            }
        }
        // G04（ドウェル）行では X/P はドウェル時間であり、座標軸ではない
        const isDwellLine = words.some(w => w.letter === 'G' && /^0?4(?:\.0)?$/i.test(w.value));
        // G10（座標系オフセット設定）行では X/Y/Z/A/B/C はオフセット値であり、現在位置ではない
        const isCoordinateOffsetLine = isG10;

        let lineTriggersToolChange = isToolChangeLine;
        for (const word of words) {
            const letter = word.letter;
            const value = word.value;
            const resolvedValue = resolveMacroValue(value, macroVariables);

            switch (letter) {
                case 'G':
                    if (/^94(?:\.0)?$/i.test(value)) {
                        state.feedrateUnit = 'mm/min';
                    } else if (/^95(?:\.0)?$/i.test(value)) {
                        state.feedrateUnit = 'mm/rev';
                    } else if (/^5[4-9](?:\.0)?$/i.test(value) || /^54\.1$/i.test(value)) {
                        state.coordinateSystem = `G${value}`;
                        coordinateSystemParameter = undefined;
                    } else if (/^4[34](?:\.0)?$/i.test(value)) {
                        toolLengthCompensationActive = true;
                        toolLengthCompensationCancelled = false;
                        const hWord = words.find(candidate => candidate.letter === 'H');
                        if (hWord) {
                            toolLengthOffset = `H${resolveMacroValue(hWord.value, macroVariables)}`;
                        }
                    } else if (/^49(?:\.0)?$/i.test(value)) {
                        toolLengthCompensationActive = false;
                        toolLengthOffset = undefined;
                        toolLengthCompensationCancelled = true;
                    } else if (/^41(?:\.0)?$/i.test(value)) {
                        toolDiameterCompensationActive = true;
                        toolDiameterCompensationCancelled = false;
                        const dWord = words.find(candidate => candidate.letter === 'D');
                        if (dWord) {
                            toolDiameterOffset = `D${resolveMacroValue(dWord.value, macroVariables)}`;
                        }
                    } else if (/^42(?:\.0)?$/i.test(value)) {
                        toolDiameterCompensationActive = true;
                        toolDiameterCompensationCancelled = false;
                        const dWord = words.find(candidate => candidate.letter === 'D');
                        if (dWord) {
                            toolDiameterOffset = `D${resolveMacroValue(dWord.value, macroVariables)}`;
                        }
                    } else if (/^40(?:\.0)?$/i.test(value)) {
                        toolDiameterCompensationActive = false;
                        toolDiameterOffset = undefined;
                        toolDiameterCompensationCancelled = true;
                    }
                    break;
                case 'P':
                    if (state.coordinateSystem === 'G54.1') {
                        coordinateSystemParameter = `P${resolvedValue}`;
                    }
                    break;
                case 'T':
                    requestedTool = `T${resolvedValue}`;
                    magazineTool = requestedTool;
                    break;
                case 'M':
                    if (Number(resolvedValue) === 6) {
                        lineTriggersToolChange = true;
                    }
                    break;
                case 'H':
                    if (toolLengthCompensationActive) {
                        toolLengthOffset = `H${resolvedValue}`;
                    }
                    break;
                case 'D':
                    if (toolDiameterCompensationActive) {
                        toolDiameterOffset = `D${resolvedValue}`;
                    }
                    break;
                case 'F':
                    state.feedrate = resolvedValue;
                    break;
                case 'S':
                    state.spindleSpeed = resolvedValue;
                    break;
                case 'A':
                    if (!isCoordinateOffsetLine) {
                        axisA = resolvedValue;
                    }
                    break;
                case 'B':
                    if (!isCoordinateOffsetLine) {
                        axisB = resolvedValue;
                    }
                    break;
                case 'C':
                    if (!isCoordinateOffsetLine) {
                        axisC = resolvedValue;
                    }
                    break;
                case 'X':
                    if (!isDwellLine && !isCoordinateOffsetLine) {
                        axisX = formatLinearAxisValue(resolvedValue);
                    }
                    break;
                case 'Y':
                    if (!isCoordinateOffsetLine) {
                        axisY = formatLinearAxisValue(resolvedValue);
                    }
                    break;
                case 'Z':
                    if (!isCoordinateOffsetLine) {
                        axisZ = formatLinearAxisValue(resolvedValue);
                    }
                    break;
            }
        }
        if (lineTriggersToolChange && requestedTool) {
            magazineTool = spindleTool;
            spindleTool = requestedTool;
            requestedTool = undefined;
        }
        states.push({
            ...state,
            axisA: axisA ?? '未検出',
            axisB: axisB ?? '未検出',
            axisC: axisC ?? '未検出',
            axisX: axisX ?? '未検出',
            axisY: axisY ?? '未検出',
            axisZ: axisZ ?? '未検出',
            coordinateSystem: (() => {
                const base = coordinateSystemParameter
                    ? `${state.coordinateSystem} ${coordinateSystemParameter}`
                    : state.coordinateSystem;

                const offset = coordinateSystemOffsets.get(base);
                if (!offset) return base;

                const x = formatLinearAxisValue(String(offset.x ?? 0));
                const y = formatLinearAxisValue(String(offset.y ?? 0));
                const z = formatLinearAxisValue(String(offset.z ?? 0));
                return `${base}（X：${x}  Y：${y}  Z：${z}）`;
            })(),
            spindleTool: spindleTool ?? '未検出',
            magazineTool: magazineTool ?? '未検出',
            toolLengthOffset: toolLengthCompensationActive
                ? toolLengthOffset ?? '未検出'
                : toolLengthCompensationCancelled ? 'なし' : '未検出',
            toolDiameterOffset: toolDiameterCompensationActive
                ? toolDiameterOffset ?? '未検出'
                : toolDiameterCompensationCancelled ? 'なし' : '未検出'
        });
    }

    return states;
}






