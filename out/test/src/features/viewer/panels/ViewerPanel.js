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
exports.ViewerPanel = void 0;
const vscode = __importStar(require("vscode"));
const gcodeParser_1 = require("../gcodeParser");
const viewerHtml_1 = require("./viewerHtml");
/**
 * NCコードの3Dビュワーを表示するWebviewパネルを管理するクラス
 */
class ViewerPanel {
    constructor(panel, extensionUri, gcodeText, sourceEditor, sourceLineOffset, toolChangeCodes, contextOptions) {
        this._disposables = [];
        this._sourceLineDecoration = vscode.window.createTextEditorDecorationType({
            backgroundColor: new vscode.ThemeColor('editor.selectionBackground'),
            isWholeLine: true
        });
        this._panel = panel;
        this._sourceEditor = sourceEditor;
        this._sourceLineOffset = sourceLineOffset;
        this._toolChangeCodes = toolChangeCodes;
        this._contextOptions = contextOptions;
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        this._panel.webview.onDidReceiveMessage((message) => {
            if (message.type !== 'displayedLines'
                || typeof message.startLine !== 'number'
                || typeof message.endLine !== 'number'
                || !Number.isInteger(message.startLine)
                || !Number.isInteger(message.endLine)) {
                return;
            }
            this._revealSourceLines(message.startLine, message.endLine);
        }, null, this._disposables);
        // HTML生成を別モジュールから取得してセット
        const parsedData = (0, gcodeParser_1.parseGCode)(gcodeText, {
            toolChangeCodes: this._toolChangeCodes,
            initialOffsets: contextOptions?.initialOffsets,
            initialMacroVariables: contextOptions?.initialMacroVariables,
            initialCoordinateSystem: contextOptions?.initialCoordinateSystem
        });
        this._panel.webview.html = (0, viewerHtml_1.getHtmlForWebview)(parsedData, this._panel.webview, extensionUri);
    }
    static createOrShow(extensionUri, gcodeText, sourceEditor, sourceLineOffset, toolChangeCodes, contextOptions) {
        const column = vscode.ViewColumn.Two;
        if (ViewerPanel.currentPanel) {
            const currentPanel = ViewerPanel.currentPanel;
            currentPanel._panel.reveal(column);
            currentPanel._sourceEditor = sourceEditor;
            currentPanel._sourceLineOffset = sourceLineOffset;
            currentPanel._toolChangeCodes = toolChangeCodes;
            currentPanel._contextOptions = contextOptions;
            const parsedData = (0, gcodeParser_1.parseGCode)(gcodeText, {
                toolChangeCodes,
                initialOffsets: contextOptions?.initialOffsets,
                initialMacroVariables: contextOptions?.initialMacroVariables,
                initialCoordinateSystem: contextOptions?.initialCoordinateSystem
            });
            currentPanel._panel.webview.html = (0, viewerHtml_1.getHtmlForWebview)(parsedData, currentPanel._panel.webview, extensionUri);
            return;
        }
        const panel = vscode.window.createWebviewPanel('nc3DViewer', 'NCコード 3Dビュワー', column, {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')]
        });
        ViewerPanel.currentPanel = new ViewerPanel(panel, extensionUri, gcodeText, sourceEditor, sourceLineOffset, toolChangeCodes, contextOptions);
    }
    _revealSourceLines(startLine, endLine) {
        const activeEditor = vscode.window.visibleTextEditors.find(e => e.document.uri.toString() === this._sourceEditor.document.uri.toString()) ?? this._sourceEditor;
        const document = activeEditor.document;
        const firstLine = Math.max(0, Math.min(startLine + this._sourceLineOffset, document.lineCount - 1));
        const lastLine = Math.max(firstLine, Math.min(endLine + this._sourceLineOffset, document.lineCount - 1));
        const range = new vscode.Range(firstLine, 0, lastLine, document.lineAt(lastLine).text.length);
        try {
            activeEditor.setDecorations(this._sourceLineDecoration, [range]);
            activeEditor.revealRange(range, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
        }
        catch (error) {
            console.error('[NC Code Helper] Failed to reveal source lines.', error);
        }
    }
    dispose() {
        ViewerPanel.currentPanel = undefined;
        try {
            this._sourceEditor.setDecorations(this._sourceLineDecoration, []);
        }
        catch {
            // エディタが既に破棄されている場合は無視
        }
        this._sourceLineDecoration.dispose();
        this._panel.dispose();
        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }
}
exports.ViewerPanel = ViewerPanel;
