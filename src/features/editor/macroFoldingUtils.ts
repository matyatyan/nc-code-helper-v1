import * as path from 'path';
import * as fs from 'fs';
import { stripNcComments } from '../shared/macroExpression';

/**
 * サブプログラムの探索結果（コアモデル）
 */
export interface SubprogramResultCore {
    programNumber: string;
    sourceType: 'same-file' | 'same-directory' | 'not-found';
    sourceDescription: string;
    sourceFilePath?: string;
    sourceLine?: number;
    lines: string[];
}

/**
 * マクロ呼び出しブロックの識別マーカー
 */
export const FOLD_START_PREFIX = '(=== [SUBPROGRAM O';
export const FOLD_END_PREFIX = '(=== [/SUBPROGRAM O';

export function makeFoldStartMarker(programNumber: string, sourceDesc: string): string {
    return `(=== [SUBPROGRAM O${programNumber}] ${sourceDesc} ===)`;
}

export function makeFoldEndMarker(programNumber: string): string {
    return `(=== [/SUBPROGRAM O${programNumber}] ===)`;
}

export function parseFoldStartMarker(lineText: string): { isStart: boolean; programNumber?: string; source?: string } {
    const match = /^\(\s*===\s*\[SUBPROGRAM O(\d+)\]\s*(.*?)\s*===\s*\)$/i.exec(lineText.trim());
    if (match) {
        return { isStart: true, programNumber: match[1], source: match[2] };
    }
    return { isStart: false };
}

export function parseFoldEndMarker(lineText: string): { isEnd: boolean; programNumber?: string } {
    const match = /^\(\s*===\s*\[\/SUBPROGRAM O(\d+)\]\s*===\s*\)$/i.exec(lineText.trim());
    if (match) {
        return { isEnd: true, programNumber: match[1] };
    }
    return { isEnd: false };
}

/**
 * 行から G65 / G66 / G67 の指令を判定するヘルパー
 */
export function isG65Line(lineText: string): boolean {
    const uncommented = stripNcComments(lineText);
    return /(?<![A-Z])G0*65(?![\d.])/i.test(uncommented);
}

export function isG66Line(lineText: string): boolean {
    const uncommented = stripNcComments(lineText);
    return /(?<![A-Z])G0*66(?![\d.])/i.test(uncommented);
}

export function isG67Line(lineText: string): boolean {
    const uncommented = stripNcComments(lineText);
    return /(?<![A-Z])G0*67(?![\d.])/i.test(uncommented);
}

/**
 * G65 / G66 指令行から呼び出し先プログラム番号 (P...) を抽出する
 */
export function extractProgramNumber(lineText: string): string | undefined {
    const uncommented = stripNcComments(lineText);
    const match = /(?:^|[^A-Z])P\s*0*(\d+)/i.exec(uncommented);
    return match ? match[1] : undefined;
}

/**
 * テキストから指定された O 番号のサブプログラム部分 (O... 〜 M99) を抽出する
 */
export function extractSubprogramLinesFromText(content: string, programNumber: number): string[] {
    const rawLines = content.split(/\r?\n/);
    const oRegex = new RegExp(`^[ \\t]*O0*${programNumber}(?:\\b|[^0-9])`, 'i');
    const endProgramRegex = /^[ \\t]*(?:M0*(?:99|30|02)|%)(?:\b|[^0-9])/i;
    const nextORegex = /^[ \\t]*O\d+/i;

    let foundO = false;
    const result: string[] = [];

    for (let i = 0; i < rawLines.length; i++) {
        const line = rawLines[i];
        const uncommented = stripNcComments(line);

        if (!foundO) {
            if (oRegex.test(uncommented)) {
                foundO = true;
                result.push(line);
                if (endProgramRegex.test(uncommented)) {
                    break;
                }
            }
        } else {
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
export function findSubprogramInTextLines(
    lines: string[],
    programNumber: string,
    excludeRanges?: { start: number; end: number }[]
): SubprogramResultCore | undefined {
    const num = parseInt(programNumber, 10);
    if (isNaN(num)) return undefined;

    const oRegex = new RegExp(`^[ \\t]*O0*${num}(?:\\b|[^0-9])`, 'i');
    const endProgramRegex = /^[ \\t]*(?:M0*(?:99|30|02)|%)(?:\b|[^0-9])/i;
    const nextORegex = /^[ \\t]*O\d+/i;

    for (let i = 0; i < lines.length; i++) {
        if (excludeRanges && excludeRanges.some(r => i >= r.start && i <= r.end)) {
            continue;
        }

        const text = lines[i];
        const uncommented = stripNcComments(text);

        if (oRegex.test(uncommented)) {
            const subLines: string[] = [text];
            let endLine = i;

            for (let j = i + 1; j < lines.length; j++) {
                if (excludeRanges && excludeRanges.some(r => j >= r.start && j <= r.end)) {
                    continue;
                }
                const subText = lines[j];
                const subUncommented = stripNcComments(subText);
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
export function findSubprogramInDirectoryCore(
    currentFilePathOrDir: string,
    programNumber: string
): SubprogramResultCore | undefined {
    if (!currentFilePathOrDir) return undefined;

    let dirPath = currentFilePathOrDir;
    let isFile = false;
    try {
        if (fs.existsSync(currentFilePathOrDir)) {
            const stat = fs.statSync(currentFilePathOrDir);
            if (stat.isFile()) {
                dirPath = path.dirname(currentFilePathOrDir);
                isFile = true;
            }
        } else {
            dirPath = path.dirname(currentFilePathOrDir);
            isFile = true;
        }
    } catch {
        dirPath = path.dirname(currentFilePathOrDir);
        isFile = true;
    }

    if (!fs.existsSync(dirPath)) return undefined;

    const num = parseInt(programNumber, 10);
    if (isNaN(num)) return undefined;

    const padded4 = String(num).padStart(4, '0');
    const directNames = [
        `O${num}`, `O${padded4}`,
        `o${num}`, `o${padded4}`,
        `${num}`, `${padded4}`
    ];
    const extensions = ['.nc', '.gcode', '.nd1', '.all', '.txt', ''];

    try {
        const files = fs.readdirSync(dirPath);
        const filesLowerMap = new Map<string, string>();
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
                } catch {
                    // 読み取り失敗は無視して続行
                }
            }
        }
    } catch (e) {
        console.error('[NC Code Helper] Error searching subprogram in directory:', e);
    }

    return undefined;
}


/**
 * 総合探索: 優先順位① 同一ファイル -> 優先順位② 同階層ファイル
 */
export function findSubprogramCore(
    currentLines: string[],
    currentFilePath: string | undefined,
    programNumber: string,
    excludeRanges?: { start: number; end: number }[]
): SubprogramResultCore {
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
