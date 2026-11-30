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
exports.initializeDecorations = initializeDecorations;
exports.refreshDecorationStyles = refreshDecorationStyles;
exports.triggerUpdateDecorations = triggerUpdateDecorations;
exports.updateDecorations = updateDecorations;
// NCコードの装飾機能
const vscode = __importStar(require("vscode"));
const categories_1 = require("../machine/categories");
let grayDecorationType;
let debounceTimer;
// 初期化関数
function initializeDecorations(context) {
    grayDecorationType = vscode.window.createTextEditorDecorationType({
        color: '#808080'
    });
    context.subscriptions.push(grayDecorationType);
    // 終了時にカテゴリ用装飾を破棄
    context.subscriptions.push({
        dispose: () => {
            if (debounceTimer) {
                clearTimeout(debounceTimer);
            }
            categories_1.categories.forEach(cat => cat.decorationType?.dispose());
        }
    });
    refreshDecorationStyles();
}
// 設定変更時などに装飾スタイルを再設定する関数
function refreshDecorationStyles() {
    const config = vscode.workspace.getConfiguration('ncCodeHelper');
    categories_1.categories.forEach(cat => {
        // 既存の装飾を破棄
        if (cat.decorationType) {
            cat.decorationType.dispose();
        }
        // 設定値からカラーを取得（なければデフォルト値）
        const color = config.get(cat.colorKey, cat.defaultColor);
        // 新しいカラーでスタイルを構築
        cat.decorationType = vscode.window.createTextEditorDecorationType({
            color: color
        });
    });
}
// デバウンス付きの装飾更新関数
function triggerUpdateDecorations(delay = 200) {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
        updateDecorations();
    }, delay);
}
// NCコードの装飾を更新する関数
function updateDecorations() {
    const activeEditor = vscode.window.activeTextEditor;
    if (!activeEditor || activeEditor.document.languageId.toLowerCase() !== 'gcode') {
        return;
    }
    try {
        const config = vscode.workspace.getConfiguration('ncCodeHelper');
        const text = activeEditor.document.getText();
        // コメント領域の取得
        const commentRanges = [];
        const commentRegex = /\(.*?\)/g;
        let commentMatch;
        while ((commentMatch = commentRegex.exec(text)) !== null) {
            const startPos = activeEditor.document.positionAt(commentMatch.index);
            const endPos = activeEditor.document.positionAt(commentMatch.index + commentMatch[0].length);
            commentRanges.push(new vscode.Range(startPos, endPos));
        }
        // コメント内かどうかを判定する関数
        const isInsideComment = (range) => {
            return commentRanges.some(cRange => cRange.contains(range));
        };
        // グレー表示する範囲の初期化
        const grayRanges = [...commentRanges];
        // 各カテゴリごとの範囲を格納するマップ
        const rangesByCategory = new Map(categories_1.categories.map(cat => [cat, []]));
        // マクロキーワードの範囲を先に取得しておく
        const macroCategory = categories_1.categories.find(cat => cat.key === 'enableMacroColor');
        // マクロキーワードの範囲を格納する配列
        const macroKeywordSpans = [];
        // マクロキーワードの範囲を先に取得
        if (macroCategory) {
            let match;
            macroCategory.regex.lastIndex = 0;
            while ((match = macroCategory.regex.exec(text)) !== null) {
                macroKeywordSpans.push({ start: match.index, end: match.index + match[0].length });
            }
        }
        // 各カテゴリごとにマッチを抽出し、コメント内以外ならそのまま登録
        categories_1.categories.forEach(cat => {
            const isEnabled = config.get(cat.key, true);
            let match;
            cat.regex.lastIndex = 0;
            while ((match = cat.regex.exec(text)) !== null) {
                const matchStart = match.index;
                const matchEnd = matchStart + match[0].length;
                if (cat !== macroCategory && macroKeywordSpans.some(span => matchStart < span.end && span.start < matchEnd)) {
                    continue;
                }
                // コメント内かどうかを判定
                const matchRange = new vscode.Range(activeEditor.document.positionAt(matchStart), activeEditor.document.positionAt(matchEnd));
                if (isInsideComment(matchRange)) {
                    continue;
                }
                if (!isEnabled) {
                    grayRanges.push(matchRange);
                }
                else {
                    rangesByCategory.get(cat)?.push(matchRange);
                }
            }
        });
        // 各カテゴリのデコレーションを適用
        categories_1.categories.forEach(cat => {
            if (cat.decorationType) {
                const isEnabled = config.get(cat.key, true);
                activeEditor.setDecorations(cat.decorationType, isEnabled ? rangesByCategory.get(cat) ?? [] : []);
            }
        });
        // コメントなどのグレー表示を適用
        activeEditor.setDecorations(grayDecorationType, grayRanges);
    }
    catch (error) {
        console.error('[NC Code Helper] Failed to update NC decorations.', error);
    }
}
