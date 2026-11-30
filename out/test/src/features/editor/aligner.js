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
exports.registerCncAligner = registerCncAligner;
// CNCコード整列・短縮
const vscode = __importStar(require("vscode"));
const macroExpression_1 = require("../shared/macroExpression");
// 整列前後のコードを差分表示する仮想ドキュメントプロバイダ。
class NCAlignDiffProvider {
    constructor() {
        this._onDidChange = new vscode.EventEmitter();
        this.onDidChange = this._onDidChange.event;
        this.contents = new Map();
    }
    set(uri, content) {
        this.contents.set(uri.toString(), content);
        this._onDidChange.fire(uri);
    }
    provideTextDocumentContent(uri) {
        return this.contents.get(uri.toString()) ?? '';
    }
}
NCAlignDiffProvider.scheme = 'nc-align-diff';
// CNCコード整列・短縮コマンドの登録
function registerCncAligner(context) {
    const diffProvider = new NCAlignDiffProvider();
    context.subscriptions.push(vscode.workspace.registerTextDocumentContentProvider(NCAlignDiffProvider.scheme, diffProvider));
    const disposable = vscode.commands.registerCommand('ncCodeHelper.alignCncCode', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }
        const selection = editor.selection;
        const targetText = selection.isEmpty ? editor.document.getText() : editor.document.getText(selection);
        const formattedText = formatAndShortenNcCode(targetText);
        const originalUri = vscode.Uri.parse(`${NCAlignDiffProvider.scheme}:original?${Date.now()}`);
        const formattedUri = vscode.Uri.parse(`${NCAlignDiffProvider.scheme}:formatted?${Date.now()}`);
        diffProvider.set(originalUri, targetText);
        diffProvider.set(formattedUri, formattedText);
        const title = 'CNCコード整列プレビュー (変更前 ↔ 整列後)';
        await vscode.commands.executeCommand('vscode.diff', originalUri, formattedUri, title);
    });
    context.subscriptions.push(disposable);
}
// CNCコード整列・短縮の実装
function formatAndShortenNcCode(targetText) {
    const lines = targetText.split(/\r?\n/);
    const variables = new Map();
    const skippedLines = new Set();
    const jumpToLabel = (label, gotoLineIndex) => {
        for (let j = gotoLineIndex + 1; j < lines.length; j++) {
            const targetLine = lines[j].trim();
            const nMatch = new RegExp(`\\bN0*${label}\\b`, 'i').test(targetLine);
            if (nMatch) {
                for (let skipped = gotoLineIndex + 1; skipped < j; skipped++) {
                    skippedLines.add(skipped);
                }
                return j;
            }
        }
        return -1;
    };
    // ジャンプ先から走査を再開し、後続の条件分岐も順に評価する
    for (let i = 0; i < lines.length; i++) {
        const trimmed = lines[i].trim();
        // 1. マクロ変数の代入式を評価して記憶を更新する
        if (/#\d+\s*=/.test((0, macroExpression_1.stripNcComments)(trimmed))) {
            (0, macroExpression_1.updateMacroVariablesFromLine)(trimmed, variables);
            continue;
        }
        // 2. IF[...]GOTO... のような条件付きジャンプの評価（現在の変数マップを使用）
        const ifGotoMatch = /IF\s*\[(.*)\]\s*GOTO\s*([0-9A-Z]+)/i.exec((0, macroExpression_1.stripNcComments)(trimmed));
        if (ifGotoMatch) {
            const condition = ifGotoMatch[1];
            let bracketDepth = 0;
            let comparison;
            for (let position = 0; position < condition.length; position++) {
                if (condition[position] === '[')
                    bracketDepth++;
                else if (condition[position] === ']')
                    bracketDepth--;
                if (bracketDepth !== 0)
                    continue;
                const match = /^(EQ|NE|GT|LT|GE|LE)\b/i.exec(condition.slice(position));
                if (match && !/[A-Z]/i.test(condition[position - 1] ?? '')) {
                    comparison = { index: position, operator: match[1].toUpperCase() };
                    break;
                }
            }
            if (!comparison) {
                continue;
            }
            const left = (0, macroExpression_1.evaluateMacroExpression)(condition.slice(0, comparison.index), variables);
            const right = (0, macroExpression_1.evaluateMacroExpression)(condition.slice(comparison.index + comparison.operator.length), variables);
            if (left === undefined || right === undefined) {
                continue;
            }
            let conditionMet = false;
            switch (comparison.operator) {
                case 'EQ':
                    conditionMet = left === right;
                    break;
                case 'NE':
                    conditionMet = left !== right;
                    break;
                case 'GT':
                    conditionMet = left > right;
                    break;
                case 'LT':
                    conditionMet = left < right;
                    break;
                case 'GE':
                    conditionMet = left >= right;
                    break;
                case 'LE':
                    conditionMet = left <= right;
                    break;
            }
            if (conditionMet) {
                const targetIndex = jumpToLabel(ifGotoMatch[2], i);
                if (targetIndex !== -1) {
                    i = targetIndex - 1;
                }
            }
            continue;
        }
        // 3. 条件なしの単体 GOTO の場合
        const simpleGotoMatch = /\bGOTO\s*([0-9A-Z]+)/i.exec(trimmed);
        if (simpleGotoMatch) {
            const targetIndex = jumpToLabel(simpleGotoMatch[1], i);
            if (targetIndex !== -1) {
                i = targetIndex - 1;
            }
        }
    }
    // 4. ジャンプで通過した行を除外する
    const processedLines = [];
    for (let i = 0; i < lines.length; i++) {
        if (skippedLines.has(i)) {
            continue;
        }
        processedLines.push(lines[i]);
    }
    // 5. 各行の基本的なフォーマット整列
    return processedLines.map(line => {
        let trimmed = line.trim();
        if (!trimmed)
            return '';
        trimmed = trimmed
            .replace(/\bIF\s*\[/gi, 'IF[')
            .replace(/\s*,\s*/g, ', ');
        return trimmed;
    }).join('\n');
}
