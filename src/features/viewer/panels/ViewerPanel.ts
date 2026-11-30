import * as vscode from 'vscode';
import { Offset3D, parseGCode } from '../gcodeParser';
import { getHtmlForWebview } from './viewerHtml';

export interface ViewerContextOptions {
    initialOffsets?: Map<string, Offset3D>;
    initialMacroVariables?: Map<number, number>;
    initialCoordinateSystem?: string;
}

/**
 * NCコードの3Dビュワーを表示するWebviewパネルを管理するクラス
 */
export class ViewerPanel {
    public static currentPanel: ViewerPanel | undefined;
    private readonly _panel: vscode.WebviewPanel;
    private _disposables: vscode.Disposable[] = [];
    private _sourceEditor: vscode.TextEditor;
    private _sourceLineOffset: number;
    private _toolChangeCodes: string[];
    private _contextOptions?: ViewerContextOptions;
    private readonly _sourceLineDecoration = vscode.window.createTextEditorDecorationType({
        backgroundColor: new vscode.ThemeColor('editor.selectionBackground'),
        isWholeLine: true
    });

    private constructor(
        panel: vscode.WebviewPanel,
        extensionUri: vscode.Uri,
        gcodeText: string,
        sourceEditor: vscode.TextEditor,
        sourceLineOffset: number,
        toolChangeCodes: string[],
        contextOptions?: ViewerContextOptions
    ) {
        this._panel = panel;
        this._sourceEditor = sourceEditor;
        this._sourceLineOffset = sourceLineOffset;
        this._toolChangeCodes = toolChangeCodes;
        this._contextOptions = contextOptions;
        
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        this._panel.webview.onDidReceiveMessage(
            (message: { type?: string; startLine?: number; endLine?: number }) => {
                if (message.type !== 'displayedLines'
                    || typeof message.startLine !== 'number'
                    || typeof message.endLine !== 'number'
                    || !Number.isInteger(message.startLine)
                    || !Number.isInteger(message.endLine)) {
                    return;
                }

                this._revealSourceLines(message.startLine, message.endLine);
            },
            null,
            this._disposables
        );

        // HTML生成を別モジュールから取得してセット
        const parsedData = parseGCode(gcodeText, {
            toolChangeCodes: this._toolChangeCodes,
            initialOffsets: contextOptions?.initialOffsets,
            initialMacroVariables: contextOptions?.initialMacroVariables,
            initialCoordinateSystem: contextOptions?.initialCoordinateSystem
        });
        this._panel.webview.html = getHtmlForWebview(parsedData, this._panel.webview, extensionUri);
    }

    public static createOrShow(
        extensionUri: vscode.Uri,
        gcodeText: string,
        sourceEditor: vscode.TextEditor,
        sourceLineOffset: number,
        toolChangeCodes: string[],
        contextOptions?: ViewerContextOptions
    ) {
        const column = vscode.ViewColumn.Two;

        if (ViewerPanel.currentPanel) {
            const currentPanel = ViewerPanel.currentPanel;
            currentPanel._panel.reveal(column);
            currentPanel._sourceEditor = sourceEditor;
            currentPanel._sourceLineOffset = sourceLineOffset;
            currentPanel._toolChangeCodes = toolChangeCodes;
            currentPanel._contextOptions = contextOptions;
            const parsedData = parseGCode(gcodeText, {
                toolChangeCodes,
                initialOffsets: contextOptions?.initialOffsets,
                initialMacroVariables: contextOptions?.initialMacroVariables,
                initialCoordinateSystem: contextOptions?.initialCoordinateSystem
            });
            currentPanel._panel.webview.html = getHtmlForWebview(parsedData, currentPanel._panel.webview, extensionUri);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'nc3DViewer',
            'NCコード 3Dビュワー',
            column,
            {
                enableScripts: true,
                localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')]
            }
        );

        ViewerPanel.currentPanel = new ViewerPanel(
            panel,
            extensionUri,
            gcodeText,
            sourceEditor,
            sourceLineOffset,
            toolChangeCodes,
            contextOptions
        );
    }

    private _revealSourceLines(startLine: number, endLine: number) {
        const activeEditor = vscode.window.visibleTextEditors.find(
            e => e.document.uri.toString() === this._sourceEditor.document.uri.toString()
        ) ?? this._sourceEditor;

        const document = activeEditor.document;
        const firstLine = Math.max(0, Math.min(startLine + this._sourceLineOffset, document.lineCount - 1));
        const lastLine = Math.max(firstLine, Math.min(endLine + this._sourceLineOffset, document.lineCount - 1));
        const range = new vscode.Range(
            firstLine,
            0,
            lastLine,
            document.lineAt(lastLine).text.length
        );

        try {
            activeEditor.setDecorations(this._sourceLineDecoration, [range]);
            activeEditor.revealRange(range, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
        } catch (error) {
            console.error('[NC Code Helper] Failed to reveal source lines.', error);
        }
    }

    public dispose() {
        ViewerPanel.currentPanel = undefined;
        try {
            this._sourceEditor.setDecorations(this._sourceLineDecoration, []);
        } catch {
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
