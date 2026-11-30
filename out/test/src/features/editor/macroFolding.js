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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NcMacroPreviewProvider = exports.NcMacroDefinitionProvider = exports.NcMacroHoverProvider = exports.NcMacroCodeActionProvider = exports.NcMacroCodeLensProvider = exports.NcMacroFoldingRangeProvider = void 0;
exports.getProgramNumberRange = getProgramNumberRange;
exports.findSubprogram = findSubprogram;
exports.getExpandedBlockRanges = getExpandedBlockRanges;
exports.expandMacroAtLine = expandMacroAtLine;
exports.collapseMacroAtLine = collapseMacroAtLine;
exports.expandAllMacros = expandAllMacros;
exports.collapseAllMacros = collapseAllMacros;
exports.openMacroExpandedPreview = openMacroExpandedPreview;
exports.registerMacroFolding = registerMacroFolding;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const macroExpression_1 = require("../shared/macroExpression");
const macroFoldingUtils_1 = require("./macroFoldingUtils");
__exportStar(require("./macroFoldingUtils"), exports);
/**
 * G65 / G66 指令行内の P アドレスの範囲 (Range) を取得する
 */
function getProgramNumberRange(document, lineNumber) {
    const line = document.lineAt(lineNumber);
    const text = line.text;
    const match = /(?:^|[^A-Z])(P\s*0*(\d+))/i.exec(text);
    if (!match)
        return undefined;
    const startChar = match.index + (match[0].length - match[1].length);
    const endChar = startChar + match[1].length;
    return new vscode.Range(lineNumber, startChar, lineNumber, endChar);
}
/**
 * ドキュメントからサブプログラムを探索する（VS Code ラッパー）
 */
function findSubprogram(document, programNumber, excludeRanges) {
    const lines = [];
    for (let i = 0; i < document.lineCount; i++) {
        lines.push(document.lineAt(i).text);
    }
    let filePath = document.uri.scheme === 'file' ? document.uri.fsPath : undefined;
    if (!filePath && vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
        filePath = vscode.workspace.workspaceFolders[0].uri.fsPath;
    }
    const coreResult = (0, macroFoldingUtils_1.findSubprogramCore)(lines, filePath, programNumber, excludeRanges);
    let sourceUri;
    if (coreResult.sourceType === 'same-file') {
        sourceUri = document.uri;
    }
    else if (coreResult.sourceFilePath) {
        sourceUri = vscode.Uri.file(coreResult.sourceFilePath);
    }
    return {
        ...coreResult,
        sourceUri
    };
}
/**
 * ドキュメント内の既存の展開済みブロック範囲を取得
 */
function getExpandedBlockRanges(document) {
    const blocks = [];
    let currentStart = null;
    let currentProgramNumber = '';
    for (let i = 0; i < document.lineCount; i++) {
        const text = document.lineAt(i).text;
        const startCheck = (0, macroFoldingUtils_1.parseFoldStartMarker)(text);
        if (startCheck.isStart) {
            if (currentStart !== null) {
                blocks.push({
                    start: currentStart,
                    end: currentStart,
                    programNumber: currentProgramNumber
                });
            }
            currentStart = i;
            currentProgramNumber = startCheck.programNumber || '';
            if (startCheck.source === '未検出') {
                const nextText = i + 1 < document.lineCount ? document.lineAt(i + 1).text : '';
                if (!(0, macroFoldingUtils_1.parseFoldEndMarker)(nextText).isEnd) {
                    blocks.push({
                        start: i,
                        end: i,
                        programNumber: currentProgramNumber
                    });
                    currentStart = null;
                    currentProgramNumber = '';
                }
            }
            continue;
        }
        const endCheck = (0, macroFoldingUtils_1.parseFoldEndMarker)(text);
        if (endCheck.isEnd && currentStart !== null) {
            blocks.push({
                start: currentStart,
                end: i,
                programNumber: currentProgramNumber
            });
            currentStart = null;
            currentProgramNumber = '';
        }
    }
    if (currentStart !== null) {
        blocks.push({
            start: currentStart,
            end: currentStart,
            programNumber: currentProgramNumber
        });
    }
    return blocks;
}
/**
 * コードフォールディングプロバイダー
 */
class NcMacroFoldingRangeProvider {
    provideFoldingRanges(document, _context, token) {
        const ranges = [];
        const lineCount = document.lineCount;
        let activeG66StartLine = null;
        let activeFoldStartLine = null;
        let activeOStartLine = null;
        for (let i = 0; i < lineCount; i++) {
            if (token.isCancellationRequested)
                return ranges;
            const line = document.lineAt(i);
            const text = line.text;
            const trimmed = text.trim();
            // 1. 展開されたマクロサブプログラムブロックのフォールディング
            const startCheck = (0, macroFoldingUtils_1.parseFoldStartMarker)(trimmed);
            if (startCheck.isStart) {
                activeFoldStartLine = i;
                continue;
            }
            const endCheck = (0, macroFoldingUtils_1.parseFoldEndMarker)(trimmed);
            if (endCheck.isEnd && activeFoldStartLine !== null) {
                ranges.push(new vscode.FoldingRange(activeFoldStartLine, i, vscode.FoldingRangeKind.Region));
                activeFoldStartLine = null;
                continue;
            }
            // 展開ブロック内は他の構文解析をスキップ
            if (activeFoldStartLine !== null) {
                continue;
            }
            const uncommented = (0, macroExpression_1.stripNcComments)(text);
            // 2. G66 〜 G67 モーダルマクロ区間のフォールディング
            if ((0, macroFoldingUtils_1.isG66Line)(uncommented)) {
                activeG66StartLine = i;
            }
            if ((0, macroFoldingUtils_1.isG67Line)(uncommented) && activeG66StartLine !== null) {
                ranges.push(new vscode.FoldingRange(activeG66StartLine, i, vscode.FoldingRangeKind.Region));
                activeG66StartLine = null;
            }
            // 3. 同一ファイル内の O番号 〜 M99 区間のフォールディング
            if (/^[ \t]*O\d+/i.test(uncommented)) {
                if (activeOStartLine !== null && i > activeOStartLine) {
                    ranges.push(new vscode.FoldingRange(activeOStartLine, i - 1, vscode.FoldingRangeKind.Region));
                }
                activeOStartLine = i;
            }
            if (/^[ \t]*M0*(?:99|30|02)(?:\b|[^0-9])/i.test(uncommented) && activeOStartLine !== null) {
                ranges.push(new vscode.FoldingRange(activeOStartLine, i, vscode.FoldingRangeKind.Region));
                activeOStartLine = null;
            }
        }
        // ファイル終端での閉じ漏れ補正
        if (activeG66StartLine !== null && activeG66StartLine < lineCount - 1) {
            ranges.push(new vscode.FoldingRange(activeG66StartLine, lineCount - 1, vscode.FoldingRangeKind.Region));
        }
        if (activeOStartLine !== null && activeOStartLine < lineCount - 1) {
            ranges.push(new vscode.FoldingRange(activeOStartLine, lineCount - 1, vscode.FoldingRangeKind.Region));
        }
        return ranges;
    }
}
exports.NcMacroFoldingRangeProvider = NcMacroFoldingRangeProvider;
/**
 * CodeLens プロバイダー
 */
class NcMacroCodeLensProvider {
    constructor() {
        this._onDidChangeCodeLenses = new vscode.EventEmitter();
        this.onDidChangeCodeLenses = this._onDidChangeCodeLenses.event;
    }
    refresh() {
        this._onDidChangeCodeLenses.fire();
    }
    provideCodeLenses(document, token) {
        const config = vscode.workspace.getConfiguration('ncCodeHelper.macroFolding');
        if (!config.get('enableCodeLens', true)) {
            return [];
        }
        const lenses = [];
        const lineCount = document.lineCount;
        for (let i = 0; i < lineCount; i++) {
            if (token.isCancellationRequested)
                return lenses;
            const line = document.lineAt(i);
            const uncommented = (0, macroExpression_1.stripNcComments)(line.text);
            const isG65 = (0, macroFoldingUtils_1.isG65Line)(uncommented);
            const isG66 = (0, macroFoldingUtils_1.isG66Line)(uncommented);
            if (isG65 || isG66) {
                const pNum = (0, macroFoldingUtils_1.extractProgramNumber)(uncommented);
                if (!pNum)
                    continue;
                // 次行がすでに展開済みマーカーかチェック
                let isExpanded = false;
                if (i + 1 < lineCount) {
                    const nextLine = document.lineAt(i + 1).text;
                    const check = (0, macroFoldingUtils_1.parseFoldStartMarker)(nextLine);
                    if (check.isStart) {
                        isExpanded = true;
                    }
                }
                const range = new vscode.Range(i, 0, i, line.text.length);
                const typeLabel = isG65 ? 'G65' : 'G66';
                if (isExpanded) {
                    lenses.push(new vscode.CodeLens(range, {
                        title: `$(chevron-down) [${typeLabel}] サブプログラム O${pNum} を閉じる`,
                        command: 'ncCodeHelper.collapseMacroAtLine',
                        arguments: [i]
                    }));
                }
                else {
                    lenses.push(new vscode.CodeLens(range, {
                        title: `$(chevron-right) [${typeLabel}] サブプログラム O${pNum} を展開 (コードフォールディング)`,
                        command: 'ncCodeHelper.expandMacroAtLine',
                        arguments: [i]
                    }));
                }
            }
        }
        return lenses;
    }
}
exports.NcMacroCodeLensProvider = NcMacroCodeLensProvider;
/**
 * CodeAction プロバイダー（電球アイコン / Quick Fix でマクロ展開・折りたたみを提供）
 */
class NcMacroCodeActionProvider {
    provideCodeActions(document, range, _context, _token) {
        const line = range.start.line;
        const lineText = document.lineAt(line).text;
        const uncommented = (0, macroExpression_1.stripNcComments)(lineText);
        const isG65 = (0, macroFoldingUtils_1.isG65Line)(uncommented);
        const isG66 = (0, macroFoldingUtils_1.isG66Line)(uncommented);
        if (!isG65 && !isG66) {
            if ((0, macroFoldingUtils_1.parseFoldStartMarker)(lineText).isStart) {
                const action = new vscode.CodeAction('マクロサブプログラムを閉じる', vscode.CodeActionKind.Empty);
                action.command = {
                    title: 'マクロサブプログラムを閉じる',
                    command: 'ncCodeHelper.collapseMacroAtLine',
                    arguments: [line]
                };
                return [action];
            }
            return [];
        }
        const pNum = (0, macroFoldingUtils_1.extractProgramNumber)(uncommented);
        if (!pNum)
            return [];
        const isExpanded = line + 1 < document.lineCount && (0, macroFoldingUtils_1.parseFoldStartMarker)(document.lineAt(line + 1).text).isStart;
        const actions = [];
        if (isExpanded) {
            const action = new vscode.CodeAction(`$(chevron-down) サブプログラム O${pNum} を閉じる`, vscode.CodeActionKind.Empty);
            action.command = {
                title: `サブプログラム O${pNum} を閉じる`,
                command: 'ncCodeHelper.collapseMacroAtLine',
                arguments: [line]
            };
            action.isPreferred = true;
            actions.push(action);
        }
        else {
            const action = new vscode.CodeAction(`$(chevron-right) サブプログラム O${pNum} を展開 (コードフォールディング)`, vscode.CodeActionKind.Empty);
            action.command = {
                title: `サブプログラム O${pNum} を展開 (コードフォールディング)`,
                command: 'ncCodeHelper.expandMacroAtLine',
                arguments: [line]
            };
            action.isPreferred = true;
            actions.push(action);
        }
        return actions;
    }
}
exports.NcMacroCodeActionProvider = NcMacroCodeActionProvider;
/**
 * ホバープロバイダー（G65/G66のP指定箇所にサブプログラム概要を表示）
 */
class NcMacroHoverProvider {
    provideHover(document, position, _token) {
        const lineText = document.lineAt(position.line).text;
        const uncommented = (0, macroExpression_1.stripNcComments)(lineText);
        const isG65 = (0, macroFoldingUtils_1.isG65Line)(uncommented);
        const isG66 = (0, macroFoldingUtils_1.isG66Line)(uncommented);
        if (!isG65 && !isG66)
            return undefined;
        const pRange = getProgramNumberRange(document, position.line);
        if (!pRange || !pRange.contains(position))
            return undefined;
        const pNum = (0, macroFoldingUtils_1.extractProgramNumber)(uncommented);
        if (!pNum)
            return undefined;
        const excludeRanges = getExpandedBlockRanges(document);
        const sub = findSubprogram(document, pNum, excludeRanges);
        const md = new vscode.MarkdownString();
        const typeLabel = isG65 ? 'G65 マクロ呼び出し' : 'G66 モーダルマクロ呼び出し';
        md.appendMarkdown(`**${typeLabel} (O${pNum})**\n\n`);
        md.appendMarkdown(`- 探索元: \`${sub.sourceDescription}\`\n`);
        md.appendMarkdown(`- 優先順位: ①同一ファイル ②同階層のファイル\n\n`);
        if (sub.sourceType === 'not-found') {
            md.appendMarkdown(`*(サブプログラム O${pNum} は見つかりませんでした)*\n`);
        }
        else {
            md.appendMarkdown('```gcode\n');
            const previewLines = sub.lines.slice(0, 15);
            md.appendMarkdown(previewLines.join('\n'));
            if (sub.lines.length > 15) {
                md.appendMarkdown(`\n... (${sub.lines.length - 15} 行省略)`);
            }
            md.appendMarkdown('\n```');
        }
        return new vscode.Hover(md, pRange);
    }
}
exports.NcMacroHoverProvider = NcMacroHoverProvider;
/**
 * 定義へ移動プロバイダー（F12 でサブプログラム定義へジャンプ）
 */
class NcMacroDefinitionProvider {
    provideDefinition(document, position, _token) {
        const lineText = document.lineAt(position.line).text;
        const uncommented = (0, macroExpression_1.stripNcComments)(lineText);
        if (!(0, macroFoldingUtils_1.isG65Line)(uncommented) && !(0, macroFoldingUtils_1.isG66Line)(uncommented))
            return undefined;
        const pRange = getProgramNumberRange(document, position.line);
        if (!pRange || !pRange.contains(position))
            return undefined;
        const pNum = (0, macroFoldingUtils_1.extractProgramNumber)(uncommented);
        if (!pNum)
            return undefined;
        const excludeRanges = getExpandedBlockRanges(document);
        const sub = findSubprogram(document, pNum, excludeRanges);
        if (sub.sourceUri) {
            const targetLine = sub.sourceLine ?? 0;
            return new vscode.Location(sub.sourceUri, new vscode.Position(targetLine, 0));
        }
        return undefined;
    }
}
exports.NcMacroDefinitionProvider = NcMacroDefinitionProvider;
/**
 * 指定行のマクロを展開し、コードフォールディングを適用する
 */
async function expandMacroAtLine(editor, lineNumber) {
    const document = editor.document;
    const targetLine = lineNumber ?? editor.selection.active.line;
    if (targetLine < 0 || targetLine >= document.lineCount)
        return;
    const lineText = document.lineAt(targetLine).text;
    const uncommented = (0, macroExpression_1.stripNcComments)(lineText);
    if (!(0, macroFoldingUtils_1.isG65Line)(uncommented) && !(0, macroFoldingUtils_1.isG66Line)(uncommented)) {
        vscode.window.showInformationMessage('カーソル行に G65 または G66 マクロ呼び出しがありません。');
        return;
    }
    const pNum = (0, macroFoldingUtils_1.extractProgramNumber)(uncommented);
    if (!pNum) {
        vscode.window.showWarningMessage('プログラム番号 (Pコード) が指定されていません。');
        return;
    }
    // すでに展開済みか確認
    if (targetLine + 1 < document.lineCount) {
        const nextText = document.lineAt(targetLine + 1).text;
        if ((0, macroFoldingUtils_1.parseFoldStartMarker)(nextText).isStart) {
            vscode.window.showInformationMessage(`サブプログラム O${pNum} は既に展開されています。`);
            return;
        }
    }
    const excludeRanges = getExpandedBlockRanges(document);
    const sub = findSubprogram(document, pNum, excludeRanges);
    if (sub.sourceType === 'not-found') {
        vscode.window.showWarningMessage(`サブプログラム O${pNum} が見つかりませんでした。①同一ファイル内に「O${pNum}」が記述されているか、②現在読んでいるファイルと同じフォルダに「O${pNum}.nc」等のファイルがあるかご確認ください。`);
    }
    const config = vscode.workspace.getConfiguration('ncCodeHelper.macroFolding');
    const indentSize = config.get('indentSize', 2);
    const indentSpaces = ' '.repeat(Math.max(1, indentSize));
    const callLineIndent = /^[ \t]*/.exec(lineText)?.[0] ?? '';
    const subIndent = callLineIndent + indentSpaces;
    const startMarker = `${subIndent}${(0, macroFoldingUtils_1.makeFoldStartMarker)(pNum, sub.sourceDescription)}`;
    let blockLines;
    if (sub.sourceType === 'not-found') {
        blockLines = [startMarker];
    }
    else {
        const endMarker = `${subIndent}${(0, macroFoldingUtils_1.makeFoldEndMarker)(pNum)}`;
        const indentedSubLines = sub.lines.map(l => (l.trim().length > 0 ? `${subIndent}${l}` : l));
        blockLines = [
            startMarker,
            ...indentedSubLines,
            endMarker
        ];
    }
    const insertText = '\n' + blockLines.join('\n');
    const insertPos = document.lineAt(targetLine).range.end;
    const success = await editor.edit(editBuilder => {
        editBuilder.insert(insertPos, insertText);
    });
    if (success) {
        const autoFold = config.get('autoFoldOnExpand', false);
        if (autoFold) {
            const foldTargetLine = targetLine + 1;
            editor.selection = new vscode.Selection(foldTargetLine, 0, foldTargetLine, 0);
            await vscode.commands.executeCommand('editor.fold', {
                levels: 1,
                direction: 'up',
                selectionLines: [foldTargetLine]
            });
        }
    }
}
/**
 * 指定行の展開済みマクロを削除（閉じる）
 */
async function collapseMacroAtLine(editor, lineNumber) {
    const document = editor.document;
    const targetLine = lineNumber ?? editor.selection.active.line;
    if (targetLine < 0 || targetLine >= document.lineCount)
        return;
    let startLine = -1;
    let endLine = -1;
    if (targetLine + 1 < document.lineCount && (0, macroFoldingUtils_1.parseFoldStartMarker)(document.lineAt(targetLine + 1).text).isStart) {
        startLine = targetLine + 1;
    }
    else if ((0, macroFoldingUtils_1.parseFoldStartMarker)(document.lineAt(targetLine).text).isStart) {
        startLine = targetLine;
    }
    else {
        for (let i = targetLine; i >= 0; i--) {
            if ((0, macroFoldingUtils_1.parseFoldStartMarker)(document.lineAt(i).text).isStart) {
                startLine = i;
                break;
            }
            if (i < targetLine && (0, macroFoldingUtils_1.parseFoldEndMarker)(document.lineAt(i).text).isEnd) {
                break;
            }
        }
    }
    if (startLine === -1) {
        vscode.window.showInformationMessage('閉じる対象の展開済みマクロが見つかりません。');
        return;
    }
    for (let i = startLine; i < document.lineCount; i++) {
        if ((0, macroFoldingUtils_1.parseFoldEndMarker)(document.lineAt(i).text).isEnd) {
            endLine = i;
            break;
        }
        if (i > startLine && (0, macroFoldingUtils_1.parseFoldStartMarker)(document.lineAt(i).text).isStart) {
            break;
        }
    }
    if (endLine === -1) {
        // 終了マーカーがない場合（未検出マーカーなどの単一行）
        endLine = startLine;
    }
    const prevLineEnd = document.lineAt(startLine - 1).range.end;
    const deleteRange = new vscode.Range(prevLineEnd, document.lineAt(endLine).range.end);
    await editor.edit(editBuilder => {
        editBuilder.delete(deleteRange);
    });
}
/**
 * ファイル内のすべての G65 / G66 マクロを展開する
 */
async function expandAllMacros(editor) {
    const document = editor.document;
    const linesToExpand = [];
    for (let i = 0; i < document.lineCount; i++) {
        const uncommented = (0, macroExpression_1.stripNcComments)(document.lineAt(i).text);
        if ((0, macroFoldingUtils_1.isG65Line)(uncommented) || (0, macroFoldingUtils_1.isG66Line)(uncommented)) {
            const pNum = (0, macroFoldingUtils_1.extractProgramNumber)(uncommented);
            if (!pNum)
                continue;
            if (i + 1 < document.lineCount && (0, macroFoldingUtils_1.parseFoldStartMarker)(document.lineAt(i + 1).text).isStart) {
                continue;
            }
            linesToExpand.push(i);
        }
    }
    if (linesToExpand.length === 0) {
        vscode.window.showInformationMessage('展開可能な未展開マクロ呼び出しが見つかりませんでした。');
        return;
    }
    linesToExpand.sort((a, b) => b - a);
    const config = vscode.workspace.getConfiguration('ncCodeHelper.macroFolding');
    const autoFold = config.get('autoFoldOnExpand', false);
    for (const lineIdx of linesToExpand) {
        await expandMacroAtLine(editor, lineIdx);
    }
    if (autoFold) {
        await vscode.commands.executeCommand('editor.foldAllMarkerRegions');
    }
    vscode.window.showInformationMessage(`${linesToExpand.length} 件のマクロサブプログラムを展開しました。`);
}
/**
 * ファイル内のすべての展開済みマクロを削除（クリア）
 */
async function collapseAllMacros(editor) {
    const document = editor.document;
    const blocks = getExpandedBlockRanges(document);
    if (blocks.length === 0) {
        vscode.window.showInformationMessage('展開されたマクロサブプログラムはありません。');
        return;
    }
    blocks.sort((a, b) => b.start - a.start);
    await editor.edit(editBuilder => {
        for (const b of blocks) {
            const prevLineEnd = b.start > 0 ? document.lineAt(b.start - 1).range.end : document.lineAt(0).range.start;
            const deleteRange = new vscode.Range(prevLineEnd, document.lineAt(b.end).range.end);
            editBuilder.delete(deleteRange);
        }
    });
    vscode.window.showInformationMessage(`${blocks.length} 件の展開済みマクロを閉じました。`);
}
/**
 * 読み取り専用の展開プレビュープロバイダー (仮想ドキュメント nc-macro-preview:)
 */
class NcMacroPreviewProvider {
    constructor() {
        this._onDidChange = new vscode.EventEmitter();
        this.onDidChange = this._onDidChange.event;
    }
    update(uri) {
        this._onDidChange.fire(uri);
    }
    provideTextDocumentContent(uri) {
        const originalDocUri = vscode.Uri.parse(uri.query);
        const originalDoc = vscode.workspace.textDocuments.find(d => d.uri.toString() === originalDocUri.toString());
        if (!originalDoc) {
            return `(元ドキュメントが見つかりません: ${originalDocUri.toString()})`;
        }
        const lines = [];
        const lineCount = originalDoc.lineCount;
        for (let i = 0; i < lineCount; i++) {
            const line = originalDoc.lineAt(i);
            lines.push(line.text);
            const uncommented = (0, macroExpression_1.stripNcComments)(line.text);
            if ((0, macroFoldingUtils_1.isG65Line)(uncommented) || (0, macroFoldingUtils_1.isG66Line)(uncommented)) {
                const pNum = (0, macroFoldingUtils_1.extractProgramNumber)(uncommented);
                if (pNum) {
                    const sub = findSubprogram(originalDoc, pNum);
                    const callLineIndent = /^[ \t]*/.exec(line.text)?.[0] ?? '';
                    const subIndent = callLineIndent + '  ';
                    if (sub.sourceType === 'not-found') {
                        lines.push(`${subIndent}${(0, macroFoldingUtils_1.makeFoldStartMarker)(pNum, sub.sourceDescription)}`);
                    }
                    else {
                        lines.push(`${subIndent}${(0, macroFoldingUtils_1.makeFoldStartMarker)(pNum, sub.sourceDescription)}`);
                        for (const subLine of sub.lines) {
                            lines.push(subLine.trim().length > 0 ? `${subIndent}${subLine}` : subLine);
                        }
                        lines.push(`${subIndent}${(0, macroFoldingUtils_1.makeFoldEndMarker)(pNum)}`);
                    }
                }
            }
        }
        return lines.join('\n');
    }
}
exports.NcMacroPreviewProvider = NcMacroPreviewProvider;
NcMacroPreviewProvider.scheme = 'nc-macro-preview';
/**
 * マクロ展開プレビューを開くコマンド
 */
async function openMacroExpandedPreview(context) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showErrorMessage('アクティブなエディタがありません。');
        return;
    }
    const doc = editor.document;
    const previewUri = vscode.Uri.parse(`${NcMacroPreviewProvider.scheme}://preview/${path.basename(doc.fileName)}?${encodeURIComponent(doc.uri.toString())}`);
    const previewDoc = await vscode.workspace.openTextDocument(previewUri);
    await vscode.languages.setTextDocumentLanguage(previewDoc, 'gcode');
    await vscode.window.showTextDocument(previewDoc, {
        viewColumn: vscode.ViewColumn.Beside,
        preview: true
    });
    await vscode.commands.executeCommand('editor.foldAllMarkerRegions');
}
/**
 * マクロフォールディング機能の登録
 */
function registerMacroFolding(context) {
    const foldingProvider = new NcMacroFoldingRangeProvider();
    const codeLensProvider = new NcMacroCodeLensProvider();
    const codeActionProvider = new NcMacroCodeActionProvider();
    const hoverProvider = new NcMacroHoverProvider();
    const definitionProvider = new NcMacroDefinitionProvider();
    const previewProvider = new NcMacroPreviewProvider();
    // 1. 言語機能プロバイダーの登録
    context.subscriptions.push(vscode.languages.registerFoldingRangeProvider({ language: 'gcode' }, foldingProvider), vscode.languages.registerFoldingRangeProvider({ language: 'nc' }, foldingProvider), vscode.languages.registerCodeLensProvider({ language: 'gcode' }, codeLensProvider), vscode.languages.registerCodeLensProvider({ language: 'nc' }, codeLensProvider), vscode.languages.registerCodeActionsProvider({ language: 'gcode' }, codeActionProvider), vscode.languages.registerCodeActionsProvider({ language: 'nc' }, codeActionProvider), vscode.languages.registerHoverProvider({ language: 'gcode' }, hoverProvider), vscode.languages.registerHoverProvider({ language: 'nc' }, hoverProvider), vscode.languages.registerDefinitionProvider({ language: 'gcode' }, definitionProvider), vscode.languages.registerDefinitionProvider({ language: 'nc' }, definitionProvider), vscode.workspace.registerTextDocumentContentProvider(NcMacroPreviewProvider.scheme, previewProvider));
    // 2. コマンド登録
    context.subscriptions.push(vscode.commands.registerCommand('ncCodeHelper.expandMacroAtLine', async (line) => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            await expandMacroAtLine(editor, line);
            codeLensProvider.refresh();
        }
    }), vscode.commands.registerCommand('ncCodeHelper.collapseMacroAtLine', async (line) => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            await collapseMacroAtLine(editor, line);
            codeLensProvider.refresh();
        }
    }), vscode.commands.registerCommand('ncCodeHelper.toggleMacroAtCursor', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor)
            return;
        const line = editor.selection.active.line;
        const doc = editor.document;
        const nextLine = line + 1 < doc.lineCount ? doc.lineAt(line + 1).text : '';
        const currentLine = doc.lineAt(line).text;
        if ((0, macroFoldingUtils_1.parseFoldStartMarker)(nextLine).isStart || (0, macroFoldingUtils_1.parseFoldStartMarker)(currentLine).isStart) {
            await collapseMacroAtLine(editor, line);
        }
        else {
            await expandMacroAtLine(editor, line);
        }
        codeLensProvider.refresh();
    }), vscode.commands.registerCommand('ncCodeHelper.expandAllMacros', async () => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            await expandAllMacros(editor);
            codeLensProvider.refresh();
        }
    }), vscode.commands.registerCommand('ncCodeHelper.collapseAllMacros', async () => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            await collapseAllMacros(editor);
            codeLensProvider.refresh();
        }
    }), vscode.commands.registerCommand('ncCodeHelper.openMacroExpandedPreview', async () => {
        await openMacroExpandedPreview(context);
    }));
    // 3. ドキュメント保存時の自動クリーンアップ（安全保護）
    context.subscriptions.push(vscode.workspace.onWillSaveTextDocument(event => {
        const config = vscode.workspace.getConfiguration('ncCodeHelper.macroFolding');
        const cleanOnSave = config.get('removeOnSave', true);
        if (!cleanOnSave)
            return;
        const doc = event.document;
        if (doc.languageId !== 'gcode' && doc.languageId !== 'nc')
            return;
        const blocks = getExpandedBlockRanges(doc);
        if (blocks.length === 0)
            return;
        blocks.sort((a, b) => b.start - a.start);
        const edits = [];
        for (const b of blocks) {
            const prevLineEnd = b.start > 0 ? doc.lineAt(b.start - 1).range.end : doc.lineAt(0).range.start;
            const deleteRange = new vscode.Range(prevLineEnd, doc.lineAt(b.end).range.end);
            edits.push(vscode.TextEdit.delete(deleteRange));
        }
        event.waitUntil(Promise.resolve(edits));
        setTimeout(() => codeLensProvider.refresh(), 100);
    }));
    return { codeLensProvider };
}
