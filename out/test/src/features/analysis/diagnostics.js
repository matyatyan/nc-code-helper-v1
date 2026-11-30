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
exports.registerNcDiagnostics = registerNcDiagnostics;
// NCコードの値と主軸工具・工具長補正番号を検証
const vscode = __importStar(require("vscode"));
const programStateAnalyzer_1 = require("./programStateAnalyzer");
const toolOffsetUtils_1 = require("../shared/toolOffsetUtils");
const macroExpression_1 = require("../shared/macroExpression");
const machineStorage_1 = require("../machine/machineStorage");
const utils_1 = require("../shared/utils");
// NCコードの設定漏れや番号不一致を診断する。
function registerNcDiagnostics(context) {
    // 診断コレクションを作成し、拡張機能のライフサイクルに登録
    const diagnosticCollection = vscode.languages.createDiagnosticCollection('ncCodeChecks');
    context.subscriptions.push(diagnosticCollection);
    const debounceTimers = new Map();
    const scheduleUpdateDiagnostics = (doc, delay = 300) => {
        const key = doc.uri.toString();
        const existing = debounceTimers.get(key);
        if (existing) {
            clearTimeout(existing);
        }
        const timer = setTimeout(() => {
            debounceTimers.delete(key);
            updateDiagnostics(doc, diagnosticCollection, context);
        }, delay);
        debounceTimers.set(key, timer);
    };
    // 現在アクティブなエディタが存在する場合、初回診断を実行
    if (vscode.window.activeTextEditor) {
        updateDiagnostics(vscode.window.activeTextEditor.document, diagnosticCollection, context);
    }
    // エディタのアクティブ化やドキュメントの変更時に診断を更新するイベントリスナーを登録
    context.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(editor => {
        if (editor) {
            scheduleUpdateDiagnostics(editor.document, 100);
        }
    }), vscode.workspace.onDidChangeTextDocument(event => {
        scheduleUpdateDiagnostics(event.document, 300);
    }), vscode.workspace.onDidCloseTextDocument(doc => {
        const key = doc.uri.toString();
        const timer = debounceTimers.get(key);
        if (timer) {
            clearTimeout(timer);
            debounceTimers.delete(key);
        }
        diagnosticCollection.delete(doc.uri);
    }), {
        dispose: () => {
            debounceTimers.forEach(timer => clearTimeout(timer));
            debounceTimers.clear();
        }
    });
}
// CNCコードの値と主軸工具・工具長補正番号を検証し、診断結果を更新する関数
function updateDiagnostics(document, collection, context) {
    // 対象のドキュメントがNCコードでない場合、診断結果を削除して終了
    if (!(0, utils_1.isNcDocument)(document)) {
        collection.delete(document.uri);
        return;
    }
    const diagnostics = [];
    const toolChangeCodes = (0, machineStorage_1.getToolChangeEquivalentCodes)((0, machineStorage_1.getActiveMachineSettings)(context));
    const toolChangeMatcher = (0, utils_1.createNcCodeSequenceMatcher)(toolChangeCodes);
    const programStates = (0, programStateAnalyzer_1.getProgramStates)(document, document.lineCount - 1, toolChangeCodes);
    let previousToolLengthMismatch = false;
    let previousToolDiameterMismatch = false;
    let toolChanged = false;
    let feedCommandedSinceToolChange = false;
    let spindleSpeedCommandedSinceToolChange = false;
    let checkedFeedAndSpeedSinceToolChange = false;
    let activeDNumber = null; // 工具径補正番号のモーダル引き継ぎ用変数
    // 各行を上から順にループ処理して検証
    for (let i = 0; i < document.lineCount; i++) {
        const line = document.lineAt(i);
        // コメント部分（括弧内やセミコロン以降）を除外した純粋なコード部分を取得
        const codeText = line.text
            .replace(/\([^)]*(?:\)|$)/g, comment => ' '.repeat(comment.length))
            .split(';', 1)[0];
        // 工具交換（M06 または M6）の検出
        if (toolChangeMatcher(codeText)) {
            toolChanged = true;
            feedCommandedSinceToolChange = false;
            spindleSpeedCommandedSinceToolChange = false;
            checkedFeedAndSpeedSinceToolChange = false;
            activeDNumber = null; // 工具交換時にDの引き継ぎをリセット
        }
        // G40（工具径補正キャンセル）の検出
        if (/(?<![A-Z])G40(?![0-9.]|$)/i.test(codeText)) {
            activeDNumber = null; // G40が指令されたらこの行以降へDの引き継ぎはなし
        }
        // 行内で D 番号が指令されている場合はアクティブD番号を更新
        const toolAndRateWords = (0, macroExpression_1.extractNcWords)(codeText, 'DFSH');
        const dWord = toolAndRateWords.find(word => word.letter === 'D');
        if (dWord) {
            activeDNumber = `${dWord.letter}${dWord.value}`;
        }
        // 送り速度(F)や主軸回転数(S)の指令があるかチェック
        const hasFeedCommand = toolAndRateWords.some(word => word.letter === 'F');
        const hasSpindleSpeedCommand = toolAndRateWords.some(word => word.letter === 'S');
        feedCommandedSinceToolChange || (feedCommandedSinceToolChange = hasFeedCommand);
        spindleSpeedCommandedSinceToolChange || (spindleSpeedCommandedSinceToolChange = hasSpindleSpeedCommand);
        // 工具交換後の最初の切削送り（G01, G02, G03、固定サイクル等）で F や S が未指令の場合の警告
        const hasFeedMotionCommand = /(?<![A-Z])G(?:0?[123]|73|81|83|84|85)(?![\d.])/i.test(codeText);
        if (toolChanged && hasFeedMotionCommand && !checkedFeedAndSpeedSinceToolChange) {
            checkedFeedAndSpeedSinceToolChange = true;
            const missingCommands = [
                ...(!feedCommandedSinceToolChange ? ['【警告】送り速度：Fが指令されていません'] : []),
                ...(!spindleSpeedCommandedSinceToolChange ? ['【警告】主軸回転数：Sが指令されていません'] : [])
            ];
            for (const message of missingCommands) {
                const diagnostic = new vscode.Diagnostic(new vscode.Range(new vscode.Position(i, 0), new vscode.Position(i, line.text.length)), message, vscode.DiagnosticSeverity.Warning);
                diagnostic.source = 'NC Code Helper';
                diagnostics.push(diagnostic);
            }
        }
        // G04（ドウェル）行では X/U はドウェル時間なので座標軸の検証対象から除外
        const isDwellLine = /(?<![A-Z])G0?4(?![0-9.])/i.test(codeText);
        const axisLettersForValidation = isDwellLine ? 'ABCYZ' : 'ABCXYZ';
        // ABCXYZ 軸の数値妥当性と小数点の有無を検証
        for (const match of (0, macroExpression_1.extractNcWords)(codeText, axisLettersForValidation)) {
            const value = match.value;
            const valueStart = match.index + 1;
            const valueEnd = valueStart + value.length;
            // マクロ変数や括弧式の場合は検証をスキップ
            if (/^#\d+$/.test(value) || value.startsWith('[') ||
                /^(?:SQRT|ABS|SIN|COS|TAN|ATAN|EXP|LN|ROUND|FIX|FUP|BIN|BCD)\b/i.test(value)) {
                continue;
            }
            const range = new vscode.Range(new vscode.Position(i, match.index), new vscode.Position(i, valueEnd));
            const numericLiteral = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value);
            // 有効な数値としてパースできない場合はエラー
            if (!numericLiteral || !Number.isFinite(Number(value))) {
                const diagnostic = new vscode.Diagnostic(range, `【エラー】${match.letter} の値「${value}」を数値として認識できません。`, vscode.DiagnosticSeverity.Error);
                diagnostic.source = 'NC Code Helper';
                diagnostics.push(diagnostic);
                continue;
            }
            // 0 以外で小数点が含まれていない場合は警告
            if (Number(value) !== 0 && !value.includes('.')) {
                const diagnostic = new vscode.Diagnostic(range, `【注意】${match.letter} の値「${value}」に小数点がありません。`, vscode.DiagnosticSeverity.Warning);
                diagnostic.source = 'NC Code Helper';
                diagnostics.push(diagnostic);
            }
        }
        // 主軸工具と工具長/工具径補正番号（H/D）の検証
        const state = programStates[i];
        // G43/G44 が指令されているのに H 番号が指令されていない場合のチェック
        const g43G44Match = /(?<![A-Z])G4[34](?:\.0)?(?=[^0-9.]|$)/i.exec(codeText);
        if (g43G44Match) {
            const hasHWord = toolAndRateWords.some(word => word.letter === 'H');
            if (!hasHWord && state.spindleTool && state.spindleTool !== '未検出') {
                const expectedH = state.spindleTool.toUpperCase().startsWith('T')
                    ? state.spindleTool.replace(/^T/i, 'H')
                    : 'H';
                const diagnosticStart = g43G44Match.index;
                const diagnosticEnd = diagnosticStart + g43G44Match[0].length;
                const range = new vscode.Range(new vscode.Position(i, diagnosticStart), new vscode.Position(i, diagnosticEnd));
                const diagnostic = new vscode.Diagnostic(range, `【注意】工具長補正 (${expectedH}) を指令していません。`, vscode.DiagnosticSeverity.Warning);
                diagnostic.source = 'NC Code Helper';
                diagnostics.push(diagnostic);
            }
        }
        // G41/G42 が指令されているのに D 番号が指令されていない場合のチェック
        const g41G42Match = /(?<![A-Z])G4[12](?:\.0)?(?=[^0-9.]|$)/i.exec(codeText);
        if (g41G42Match) {
            const hasDWord = dWord !== undefined;
            // 行内にDがなく、かつモーダルでの引き継ぎ（activeDNumber）もない場合のみ警告
            if (!hasDWord && !activeDNumber && state.spindleTool && state.spindleTool !== '未検出') {
                const expectedD = state.spindleTool.toUpperCase().startsWith('T')
                    ? state.spindleTool.replace(/^T/i, 'D')
                    : 'D';
                const diagnosticStart = g41G42Match.index;
                const diagnosticEnd = diagnosticStart + g41G42Match[0].length;
                const range = new vscode.Range(new vscode.Position(i, diagnosticStart), new vscode.Position(i, diagnosticEnd));
                const diagnostic = new vscode.Diagnostic(range, `【注意】工具径補正 (${expectedD}) を指令していません。`, vscode.DiagnosticSeverity.Warning);
                diagnostic.source = 'NC Code Helper';
                diagnostics.push(diagnostic);
            }
        }
        // 工具長補正・工具径補正の番号不一致を確認する。
        const toolLengthMismatch = (0, toolOffsetUtils_1.hasToolOffsetMismatch)(state.spindleTool, state.toolLengthOffset, 'H');
        const toolDiameterMismatch = (0, toolOffsetUtils_1.hasToolOffsetMismatch)(state.spindleTool, state.toolDiameterOffset, 'D');
        const addOffsetDiagnostic = (offsetPrefix, offsetName, offsetValue, mismatch, previousMismatch, activatesCompensation) => {
            if (!mismatch) {
                return;
            }
            const offsetWord = new RegExp(`(?<![A-Z])${offsetPrefix}(?:\\[[^\\]]+\\]|#[0-9]+|[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+))`, 'i').exec(codeText);
            if (!offsetWord && !activatesCompensation.test(codeText)) {
                return;
            }
            const mismatchWord = offsetWord;
            if (!mismatchWord) {
                return;
            }
            const diagnosticStart = mismatchWord.index;
            const diagnosticEnd = diagnosticStart + mismatchWord[0].length;
            const range = new vscode.Range(new vscode.Position(i, diagnosticStart), new vscode.Position(i, diagnosticEnd));
            const diagnostic = new vscode.Diagnostic(range, `【注意】使用工具と${offsetName} (${offsetValue}) が一致していません。`, vscode.DiagnosticSeverity.Warning);
            diagnostic.source = 'NC Code Helper';
            diagnostics.push(diagnostic);
        };
        addOffsetDiagnostic('H', '工具長補正', state.toolLengthOffset, toolLengthMismatch, previousToolLengthMismatch, /(?<![A-Z])G4[34](?:\.0)?(?=[^0-9.]|$)/i);
        addOffsetDiagnostic('D', '工具径補正', state.toolDiameterOffset, toolDiameterMismatch, previousToolDiameterMismatch, /(?<![A-Z])G4[12](?:\.0)?(?=[^0-9.]|$)/i);
        previousToolLengthMismatch = toolLengthMismatch;
        previousToolDiameterMismatch = toolDiameterMismatch;
    }
    // 収集した診断結果を VS Code に反映する。
    collection.set(document.uri, diagnostics);
}
