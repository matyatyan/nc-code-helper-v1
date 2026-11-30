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
exports.registerHoverProvider = registerHoverProvider;
// Mコードのホバー表示
// マクロ変数のホバー表示（同一O番号ブロック内限定）
const vscode = __importStar(require("vscode"));
const machineStorage_1 = require("../machine/machineStorage");
const macroExpression_1 = require("../shared/macroExpression");
function normalizeNcCode(value) {
    return String(value).toUpperCase().replace(/\s+/g, '');
}
function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
// G65P9000 / G65 P9000 のようなスペース差を吸収し、範囲を特定できるように capture する。
function buildNcCodeHoverRegex(code) {
    const normalized = normalizeNcCode(code);
    const parts = normalized.match(/[A-Z]+[0-9.+-]+/g);
    if (!parts || parts.length === 0) {
        return null;
    }
    const patternParts = parts.map(part => {
        const match = part.match(/^([A-Z]+)([0-9.+-]+)$/);
        if (!match) {
            return escapeRegExp(part);
        }
        const [, letters, digits] = match;
        return `${escapeRegExp(letters)}\\s*${escapeRegExp(digits)}`;
    });
    // 直前が数値でも開始できるようにして、...Y0G65P9000 のような連結表記にも対応する。
    const pattern = `(?:^|[^A-Z])(${patternParts.join('\\s*')})(?=[^0-9.+-]|$)`;
    return new RegExp(pattern, 'gi');
}
function isProgramBlockStart(lineText) {
    const codePart = lineText
        .replace(/\([^)]*(?:\)|$)/g, '')
        .split(';', 1)[0];
    return /(?:^|\s)O\d{3,5}(?=\s|$)/i.test(codePart);
}
function registerHoverProvider(context) {
    const provider = vscode.languages.registerHoverProvider(['gcode', 'nc'], {
        provideHover(document, position, token) {
            const lineText = document.lineAt(position.line).text;
            const character = position.character;
            // 設備一覧でクリックしてONになっている設備だけをホバー対象にする
            const openedMachine = context.globalState.get('machineDetailOpenMachine', '');
            if (openedMachine) {
                const settings = (0, machineStorage_1.readMachineSettings)(context, openedMachine);
                const machineLabel = settings?.machine || openedMachine;
                const mCodes = settings?.mCodes;
                const mCodeEntries = mCodes && typeof mCodes === 'object'
                    ? Object.entries(mCodes)
                    : [];
                const toolChangeEquivalentCodes = (0, machineStorage_1.getToolChangeEquivalentCodes)(settings);
                const toolChangeSet = new Set(toolChangeEquivalentCodes.map(normalizeNcCode));
                // 1. Mコードのホバー処理（スペースなしで連結しているケースに対応）
                // 例: M06X0Y0 や M07M08 の中からカーソル位置の Mコードを検出
                const mCodeRegex = /M\d+/gi;
                let match;
                while ((match = mCodeRegex.exec(lineText)) !== null) {
                    const start = match.index;
                    const end = start + match[0].length;
                    // カーソル位置がこの Mコードの範囲内にあるか判定
                    if (character >= start && character < end) {
                        const rawCode = match[0].toUpperCase(); // 例: "M6" または "M06"
                        const mCodeRange = new vscode.Range(new vscode.Position(position.line, start), new vscode.Position(position.line, end));
                        // 2桁ゼロ埋めの変形候補（"M6" -> "M06"）を作成
                        const numMatch = rawCode.match(/^M(\d+)$/i);
                        const codeVariants = [rawCode];
                        if (numMatch) {
                            const num = parseInt(numMatch[1], 10);
                            for (const variant of [
                                `M${num.toString()}`,
                                `M${num.toString().padStart(2, '0')}`
                            ]) {
                                if (!codeVariants.includes(variant)) {
                                    codeVariants.push(variant);
                                }
                            }
                        }
                        const hoverTexts = [];
                        for (const variant of codeVariants) {
                            const normalizedVariant = normalizeNcCode(variant);
                            const entry = mCodeEntries.find(([code]) => normalizeNcCode(code) === normalizedVariant);
                            if (entry && typeof entry[1] === 'string' && entry[1].length > 0) {
                                hoverTexts.push(`**${machineLabel}**: ${entry[1]}`);
                                break;
                            }
                        }
                        if (hoverTexts.length > 0) {
                            const markdown = new vscode.MarkdownString();
                            markdown.appendMarkdown(`**${rawCode}**\n\n`);
                            markdown.appendMarkdown(hoverTexts.join('\n\n'));
                            return new vscode.Hover(markdown, mCodeRange);
                        }
                    }
                }
                // 1.5. 設備JSONで定義した任意コード（例: G65P9000 など）のホバー処理
                // - mCodes のキーは "Mxx" に限らず、任意コードを置ける扱いにする
                // - toolChangeEquivalentCodes だけ定義された場合は、デフォルト説明を表示する
                const candidateCodes = Array.from(new Set([
                    ...mCodeEntries.map(([code]) => code),
                    ...toolChangeEquivalentCodes
                ]));
                for (const candidate of candidateCodes) {
                    const regex = buildNcCodeHoverRegex(candidate);
                    if (!regex) {
                        continue;
                    }
                    regex.lastIndex = 0;
                    let seqMatch;
                    while ((seqMatch = regex.exec(lineText)) !== null) {
                        const matched = seqMatch[1];
                        if (!matched) {
                            continue;
                        }
                        const codeStart = seqMatch.index + seqMatch[0].indexOf(matched);
                        const codeEnd = codeStart + matched.length;
                        if (character < codeStart || character >= codeEnd) {
                            continue;
                        }
                        const normalizedMatched = normalizeNcCode(matched);
                        const descEntry = mCodeEntries.find(([code]) => normalizeNcCode(code) === normalizedMatched);
                        const descriptionFromJson = descEntry && typeof descEntry[1] === 'string' && descEntry[1].length > 0
                            ? descEntry[1]
                            : undefined;
                        const description = descriptionFromJson
                            ?? (toolChangeSet.has(normalizedMatched) ? '工具交換（M06相当）' : undefined);
                        if (!description) {
                            return undefined;
                        }
                        const range = new vscode.Range(new vscode.Position(position.line, codeStart), new vscode.Position(position.line, codeEnd));
                        const markdown = new vscode.MarkdownString();
                        markdown.appendMarkdown(`**${normalizedMatched}**\n\n`);
                        markdown.appendMarkdown(`**${machineLabel}**: ${description}`);
                        return new vscode.Hover(markdown, range);
                    }
                }
            }
            // 2. マクロ変数（#100, #500 等）の代入値ホバー処理（同一O番号ブロック内限定）
            const macroRange = document.getWordRangeAtPosition(position, /#\d+/);
            if (macroRange) {
                const varName = document.getText(macroRange);
                const currentLine = position.line;
                let startLine = 0;
                for (let i = currentLine; i >= 0; i--) {
                    const lineText = document.lineAt(i).text;
                    if (isProgramBlockStart(lineText)) {
                        startLine = i;
                        break;
                    }
                }
                let assignedValue = undefined;
                let foundLine = undefined;
                const macroVariables = new Map();
                for (let i = startLine; i <= currentLine; i++) {
                    const lineText = document.lineAt(i).text;
                    const codePart = lineText
                        .replace(/\([^)]*(?:\)|$)/g, '')
                        .split(';', 1)[0];
                    (0, macroExpression_1.updateMacroVariablesFromLine)(lineText, macroVariables);
                    const variableMatch = codePart.match(new RegExp(`${varName.replace('#', '\\#')}\\s*=\\s*(.+)`, 'i'));
                    if (variableMatch) {
                        assignedValue = variableMatch[1].trim();
                        foundLine = i + 1;
                    }
                }
                const markdown = new vscode.MarkdownString();
                markdown.appendMarkdown(`**マクロ変数** ${varName}\n\n`);
                if (assignedValue !== undefined && foundLine !== undefined) {
                    const evaluatedValue = macroVariables.get(Number(varName.slice(1)));
                    const displayedValue = evaluatedValue === undefined
                        ? assignedValue
                        : String(evaluatedValue);
                    markdown.appendMarkdown(`**値**: \`${displayedValue}\` ` + `*(L${foundLine} 行目で設定)*`);
                }
                else {
                    markdown.appendMarkdown(`*NULL*`);
                }
                return new vscode.Hover(markdown, macroRange);
            }
            return undefined;
        }
    });
    context.subscriptions.push(provider);
}
