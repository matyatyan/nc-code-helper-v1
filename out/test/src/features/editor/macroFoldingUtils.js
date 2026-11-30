"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FOLD_END_PREFIX = exports.FOLD_START_PREFIX = void 0;
exports.makeFoldStartMarker = makeFoldStartMarker;
exports.makeFoldEndMarker = makeFoldEndMarker;
exports.parseFoldStartMarker = parseFoldStartMarker;
exports.parseFoldEndMarker = parseFoldEndMarker;
exports.isG65Line = isG65Line;
exports.isG66Line = isG66Line;
exports.isG67Line = isG67Line;
exports.extractProgramNumber = extractProgramNumber;
exports.extractSubprogramLinesFromText = extractSubprogramLinesFromText;
exports.findSubprogramInTextLines = findSubprogramInTextLines;
exports.findSubprogramInDirectoryCore = findSubprogramInDirectoryCore;
exports.findSubprogramCore = findSubprogramCore;
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const macroExpression_1 = require("../shared/macroExpression");
/**
 * マクロ呼び出しブロックの識別マーカー
 */
exports.FOLD_START_PREFIX = '(=== [SUBPROGRAM O';
exports.FOLD_END_PREFIX = '(=== [/SUBPROGRAM O';
function makeFoldStartMarker(programNumber, sourceDesc) {
    return `(=== [SUBPROGRAM O${programNumber}] ${sourceDesc} ===)`;
}
function makeFoldEndMarker(programNumber) {
    return `(=== [/SUBPROGRAM O${programNumber}] ===)`;
}
function parseFoldStartMarker(lineText) {
    const match = /^\(\s*===\s*\[SUBPROGRAM O(\d+)\]\s*(.*?)\s*===\s*\)$/i.exec(lineText.trim());
    if (match) {
        return { isStart: true, programNumber: match[1], source: match[2] };
    }
    return { isStart: false };
}
function parseFoldEndMarker(lineText) {
    const match = /^\(\s*===\s*\[\/SUBPROGRAM O(\d+)\]\s*===\s*\)$/i.exec(lineText.trim());
    if (match) {
        return { isEnd: true, programNumber: match[1] };
    }
    return { isEnd: false };
}
/**
 * 行から G65 / G66 / G67 の指令を判定するヘルパー
 */
function isG65Line(lineText) {
    const uncommented = (0, macroExpression_1.stripNcComments)(lineText);
    return /(?<![A-Z])G0*65(?![\d.])/i.test(uncommented);
}
function isG66Line(lineText) {
    const uncommented = (0, macroExpression_1.stripNcComments)(lineText);
    return /(?<![A-Z])G0*66(?![\d.])/i.test(uncommented);
}
function isG67Line(lineText) {
    const uncommented = (0, macroExpression_1.stripNcComments)(lineText);
    return /(?<![A-Z])G0*67(?![\d.])/i.test(uncommented);
}
/**
 * G65 / G66 指令行から呼び出し先プログラム番号 (P...) を抽出する
 */
function extractProgramNumber(lineText) {
    const uncommented = (0, macroExpression_1.stripNcComments)(lineText);
    const match = /(?:^|[^A-Z])P\s*0*(\d+)/i.exec(uncommented);
    return match ? match[1] : undefined;
}
/**
 * テキストから指定された O 番号のサブプログラム部分 (O... 〜 M99) を抽出する
 */
function extractSubprogramLinesFromText(content, programNumber) {
    const rawLines = content.split(/\r?\n/);
    const oRegex = new RegExp(`^[ \\t]*O0*${programNumber}(?:\\b|[^0-9])`, 'i');
    const endProgramRegex = /^[ \\t]*(?:M0*(?:99|30|02)|%)(?:\b|[^0-9])/i;
    const nextORegex = /^[ \\t]*O\d+/i;
    let foundO = false;
    const result = [];
    for (let i = 0; i < rawLines.length; i++) {
        const line = rawLines[i];
        const uncommented = (0, macroExpression_1.stripNcComments)(line);
        if (!foundO) {
            if (oRegex.test(uncommented)) {
                foundO = true;
                result.push(line);
                if (endProgramRegex.test(uncommented)) {
                    break;
                }
            }
        }
        else {
            result.push(line);
            if (endProgramRegex.test(uncommented)) {
                break;
            }
            if (nextORegex.test(uncommented)) {
                result.pop();
                break;
            }
        }
    }
    if (foundO) {
        return result;
    }
    // O番号が見つからなかった場合（ファイル全体がサブプログラムそのものである場合）
    return rawLines.filter(l => l.trim() !== '%');
}
/**
 * 優先順位①: テキスト行配列内（同ファイル）でのサブプログラム探索
 */
function findSubprogramInTextLines(lines, programNumber, excludeRanges) {
    const num = parseInt(programNumber, 10);
    if (isNaN(num))
        return undefined;
    const oRegex = new RegExp(`^[ \\t]*O0*${num}(?:\\b|[^0-9])`, 'i');
    const endProgramRegex = /^[ \\t]*(?:M0*(?:99|30|02)|%)(?:\b|[^0-9])/i;
    const nextORegex = /^[ \\t]*O\d+/i;
    for (let i = 0; i < lines.length; i++) {
        if (excludeRanges && excludeRanges.some(r => i >= r.start && i <= r.end)) {
            continue;
        }
        const text = lines[i];
        const uncommented = (0, macroExpression_1.stripNcComments)(text);
        if (oRegex.test(uncommented)) {
            const subLines = [text];
            let endLine = i;
            for (let j = i + 1; j < lines.length; j++) {
                if (excludeRanges && excludeRanges.some(r => j >= r.start && j <= r.end)) {
                    continue;
                }
                const subText = lines[j];
                const subUncommented = (0, macroExpression_1.stripNcComments)(subText);
                subLines.push(subText);
                endLine = j;
                if (endProgramRegex.test(subUncommented)) {
                    break;
                }
                if (nextORegex.test(subUncommented)) {
                    subLines.pop();
                    endLine = j - 1;
                    break;
                }
            }
            return {
                programNumber,
                sourceType: 'same-file',
                sourceDescription: `同一ファイル (行 ${i + 1})`,
                sourceLine: i,
                lines: subLines
            };
        }
    }
    return undefined;
}
/**
 * 優先順位②: ディレクトリ内（同階層ファイル）でのサブプログラム探索
 */
function findSubprogramInDirectoryCore(currentFilePathOrDir, programNumber) {
    if (!currentFilePathOrDir)
        return undefined;
    let dirPath = currentFilePathOrDir;
    let isFile = false;
    try {
        if (fs.existsSync(currentFilePathOrDir)) {
            const stat = fs.statSync(currentFilePathOrDir);
            if (stat.isFile()) {
                dirPath = path.dirname(currentFilePathOrDir);
                isFile = true;
            }
        }
        else {
            dirPath = path.dirname(currentFilePathOrDir);
            isFile = true;
        }
    }
    catch {
        dirPath = path.dirname(currentFilePathOrDir);
        isFile = true;
    }
    if (!fs.existsSync(dirPath))
        return undefined;
    const num = parseInt(programNumber, 10);
    if (isNaN(num))
        return undefined;
    const padded4 = String(num).padStart(4, '0');
    const directNames = [
        `O${num}`, `O${padded4}`,
        `o${num}`, `o${padded4}`,
        `${num}`, `${padded4}`
    ];
    const extensions = ['.nc', '.gcode', '.nd1', '.all', '.txt', ''];
    try {
        const files = fs.readdirSync(dirPath);
        const filesLowerMap = new Map();
        for (const f of files) {
            filesLowerMap.set(f.toLowerCase(), f);
        }
        // 1. ファイル名による直接検索
        for (const base of directNames) {
            for (const ext of extensions) {
                const targetLower = `${base}${ext}`.toLowerCase();
                const actualName = filesLowerMap.get(targetLower);
                if (actualName) {
                    const fullPath = path.join(dirPath, actualName);
                    if (isFile && path.resolve(fullPath).toLowerCase() === path.resolve(currentFilePathOrDir).toLowerCase()) {
                        continue;
                    }
                    const stat = fs.statSync(fullPath);
                    if (stat.isFile()) {
                        const content = fs.readFileSync(fullPath, 'utf-8');
                        const lines = extractSubprogramLinesFromText(content, num);
                        return {
                            programNumber,
                            sourceType: 'same-directory',
                            sourceDescription: `ファイル: ${actualName}`,
                            sourceFilePath: fullPath,
                            lines
                        };
                    }
                }
            }
        }
        // 2. ディレクトリ内のNC関連ファイルの中身を走査
        const ncExts = ['.nc', '.gcode', '.nd1', '.all', '.txt'];
        const oRegex = new RegExp(`^[ \\t]*O0*${num}(?:\\b|[^0-9])`, 'im');
        for (const file of files) {
            const ext = path.extname(file).toLowerCase();
            if (ncExts.includes(ext) || ext === '') {
                const fullPath = path.join(dirPath, file);
                if (isFile && path.resolve(fullPath).toLowerCase() === path.resolve(currentFilePathOrDir).toLowerCase()) {
                    continue;
                }
                try {
                    const stat = fs.statSync(fullPath);
                    if (stat.isFile() && stat.size < 10 * 1024 * 1024) {
                        const content = fs.readFileSync(fullPath, 'utf-8');
                        if (oRegex.test(content)) {
                            const lines = extractSubprogramLinesFromText(content, num);
                            return {
                                programNumber,
                                sourceType: 'same-directory',
                                sourceDescription: `ファイル: ${file}`,
                                sourceFilePath: fullPath,
                                lines
                            };
                        }
                    }
                }
                catch {
                    // 読み取り失敗は無視して続行
                }
            }
        }
    }
    catch (e) {
        console.error('[NC Code Helper] Error searching subprogram in directory:', e);
    }
    return undefined;
}
/**
 * 総合探索: 優先順位① 同一ファイル -> 優先順位② 同階層ファイル
 */
function findSubprogramCore(currentLines, currentFilePath, programNumber, excludeRanges) {
    // 優先順位① 同一ファイル
    const inDoc = findSubprogramInTextLines(currentLines, programNumber, excludeRanges);
    if (inDoc) {
        return inDoc;
    }
    // 優先順位② 同一ディレクトリ
    if (currentFilePath) {
        const inDir = findSubprogramInDirectoryCore(currentFilePath, programNumber);
        if (inDir) {
            return inDir;
        }
    }
    return {
        programNumber,
        sourceType: 'not-found',
        sourceDescription: '未検出',
        lines: []
    };
}
