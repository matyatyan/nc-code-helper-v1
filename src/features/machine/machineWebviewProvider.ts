import * as vscode from 'vscode';
import { isNcDocument } from '../shared/utils';
import { getActiveMachineSettings, getToolChangeEquivalentCodes } from './machineStorage';
import {
    emptyProgramState,
    getProgramState as analyzeProgramState,
    getProgramStates as analyzeProgramStates,
    ProgramState
} from '../analysis/programStateAnalyzer';

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// 設備の M コード定義と、カーソル位置のプログラム状態を Webview に表示する。
export class MachineWebviewProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'ncCodeHelperMachineDetailView';
    private _view?: vscode.WebviewView;
    private _programState: ProgramState = { ...emptyProgramState };

    // Webview のローカルリソースを解決するため、拡張機能の URI を保持する。
    constructor(private readonly _extensionUri: vscode.Uri, private readonly _context: vscode.ExtensionContext) {}

    // Webview の表示設定を行い、初期 HTML を設定する。
    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this._getInitialHtml();
    }

    // アクティブエディタの状態を読み取り、Webview に反映する。
    public updateProgramState(editor?: vscode.TextEditor): void {
        try {
            this._programState = editor && isNcDocument(editor.document)
                ? this.getProgramState(editor.document, editor.selection.active)
                : { ...emptyProgramState };
        } catch (error) {
            console.error('[NC Code Helper] Failed to parse the active program state.', error);
            this._programState = { ...emptyProgramState };
        }

        if (this._view) {
            void this._view.webview.postMessage({
                type: 'programState',
                state: this._programState
            }).then(
                undefined,
                error => console.error('[NC Code Helper] Failed to send program state to the webview.', error)
            );
        }
    }

    // 設備データを元に下部パネルの HTML を更新する。
    // data は設備定義、machineNameInput は設備名または TreeItem を受け取る。
    public updateMachineData(data: any, machineNameInput: any) {
        if (!this._view) {
            return;
        }

        // 引数がオブジェクトで渡ってきた場合のセーフティガード
        const machineName = typeof machineNameInput === 'string'
            ? machineNameInput
            : (machineNameInput?.machineName || machineNameInput?.label || 'Unknown');

        // テーブル行の生成
        let rowsHtml = '';
        if (data && data.mCodes && typeof data.mCodes === 'object') {
            for (const [code, desc] of Object.entries(data.mCodes)) {
                rowsHtml += `
                    <tr>
                        <td class="code">${escapeHtml(String(code))}</td>
                        <td class="desc">${escapeHtml(String(desc))}</td>
                    </tr>
                `;
            }
        } else {
            rowsHtml = `<tr><td colspan="2">Mコード定義が見つかりません</td></tr>`;
        }

        const rawTitle = (data && typeof data.machine === 'string') ? data.machine : machineName;
        const rawDescription = (data && typeof data.description === 'string') ? data.description : '';
        const title = escapeHtml(String(rawTitle));
        const description = escapeHtml(String(rawDescription));

        this._view.webview.html = `
            <!DOCTYPE html>
            <html lang="ja">
            <head>
                <meta charset="UTF-8">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
                <style>
                    body {
                        font-family: var(--vscode-font-family);
                        margin: 0;
                        padding: 10px 15px;
                        color: var(--vscode-editor-foreground);
                        background-color: var(--vscode-editor-backgroundColor);
                    }
                    h1 {
                        font-size: 1.1em;
                        margin-top: 0;
                        margin-bottom: 4px;
                        border-bottom: 1px solid var(--vscode-panel-border);
                        padding-bottom: 4px;
                    }
                    p.desc {
                        color: var(--vscode-descriptionForeground);
                        margin: 0 0 10px;
                        font-size: 0.9em;
                    }
                    html, body {
                        height: 100%;
                    }
                    body {
                        display: flex;
                        min-height: 0;
                    }
                    .content {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                        min-height: 150px;
                        width: 100%;
                        height: 100%;
                        min-height: 0;
                    }
                    .definitions {
                        min-width: 0;
                        min-height: 0;
                        padding-right: 12px;
                        overflow-y: auto;
                    }
                    .program-state {
                        border-left: 1px solid var(--vscode-widget-border);
                        padding: 0 0 10px 16px;
                        min-width: 0;
                        min-height: 0;
                        overflow-y: auto;
                    }
                    .program-state .state-row {
                        display: grid;
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                        column-gap: 10px;
                        margin: 0 0 8px;
                    }
                    .program-state .field {
                        display: grid;
                        grid-template-columns: 6.6em 0.6em minmax(0, 1fr);
                        column-gap: 2px;
                        min-width: 0;
                        margin: 0;
                        font-size: 1em;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                    }
                    th, td {
                        text-align: left;
                        padding: 6px 10px;
                        border-bottom: 1px solid var(--vscode-widget-border);
                        font-size: 0.9em;
                    }
                    th {
                        background-color: var(--vscode-editor-lineHighlightBackground);
                        font-weight: bold;
                    }
                    tr:hover {
                        background-color: var(--vscode-list-hoverBackground);
                    }
                    td.code {
                        font-family: var(--vscode-editor-font-family);
                        font-weight: bold;
                        color: var(--vscode-symbolIcon-keywordForeground, #4ec9b0);
                        width: 100px;
                    }
                    [data-state="coordinateSystem"] {
                        white-space: nowrap;
                    }
                </style>
            </head>
            <body>
                <div class="content">
                    <section class="definitions">
                        <h1>設備: ${title}</h1>
                        ${description ? `<p class="desc">${description}</p>` : ''}
                        <table>
                            <thead>
                                <tr>
                                    <th>Mコード</th>
                                    <th>説明</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rowsHtml}
                            </tbody>
                        </table>
                    </section>
                    ${this._renderProgramStateHtml()}
                </div>
                <script>
                    window.addEventListener('message', event => {
                        if (event.data.type !== 'programState') return;
                        for (const [key, value] of Object.entries(event.data.state)) {
                            const element = document.querySelector('[data-state="' + key + '"]');
                            if (element) element.textContent = value;
                        }
                    });
                </script>
            </body>
            </html>
        `;
    }

    private _renderProgramStateHtml(): string {
        const s = this._programState;
        return `
            <section class="program-state" aria-label="カーソル位置のプログラム状態">
                <h1>加工条件データ</h1>
                <div class="state-row">
                    <p class="field"><span>使用座標系</span><span>：</span><span data-state="coordinateSystem">${escapeHtml(s.coordinateSystem)}</span></p>
                </div>
                <div class="state-row" aria-label="回転軸">
                    <p class="field"><span>回転軸A</span><span>：</span><span data-state="axisA">${escapeHtml(s.axisA)}</span></p>
                    <p class="field"><span>回転軸B</span><span>：</span><span data-state="axisB">${escapeHtml(s.axisB)}</span></p>
                    <p class="field"><span>回転軸C</span><span>：</span><span data-state="axisC">${escapeHtml(s.axisC)}</span></p>
                </div>
                <div class="state-row" aria-label="直線軸">
                    <p class="field"><span>直線軸X</span><span>：</span><span data-state="axisX">${escapeHtml(s.axisX)}</span></p>
                    <p class="field"><span>直線軸Y</span><span>：</span><span data-state="axisY">${escapeHtml(s.axisY)}</span></p>
                    <p class="field"><span>直線軸Z</span><span>：</span><span data-state="axisZ">${escapeHtml(s.axisZ)}</span></p>
                </div>
                <div class="state-row">
                    <p class="field"><span>使用工具</span><span>：</span><span data-state="spindleTool">${escapeHtml(s.spindleTool)}</span></p>
                </div>
                <div class="state-row" aria-label="工具補正">
                    <p class="field"><span>工具長補正</span><span>：</span><span data-state="toolLengthOffset">${escapeHtml(s.toolLengthOffset)}</span></p>
                    <p class="field"><span>工具径補正</span><span>：</span><span data-state="toolDiameterOffset">${escapeHtml(s.toolDiameterOffset)}</span></p>
                </div>
                <div class="state-row">
                    <p class="field"><span>待機工具</span><span>：</span><span data-state="magazineTool">${escapeHtml(s.magazineTool)}</span></p>
                </div>
                <div class="state-row" aria-label="回転・送り">
                    <p class="field"><span>回転数S</span><span>：</span><span><span data-state="spindleSpeed">${escapeHtml(s.spindleSpeed)}</span> min⁻¹</span></p>
                    <p class="field"><span>送り速度F</span><span>：</span><span><span data-state="feedrate">${escapeHtml(s.feedrate)}</span> <span data-state="feedrateUnit">${escapeHtml(s.feedrateUnit)}</span></span></p>
                </div>
            </section>
        `;
    }

    // 指定位置のプログラム状態を返す。
    public getProgramState(document: vscode.TextDocument, position: vscode.Position): ProgramState {
        const toolChangeCodes = getToolChangeEquivalentCodes(getActiveMachineSettings(this._context));
        return analyzeProgramState(document, position, toolChangeCodes);
    }

    // ドキュメントの先頭から指定行までのプログラム状態を順に返す。
    public getProgramStates(document: vscode.TextDocument, throughLine = document.lineCount - 1): ProgramState[] {
        const toolChangeCodes = getToolChangeEquivalentCodes(getActiveMachineSettings(this._context));
        return analyzeProgramStates(document, throughLine, toolChangeCodes);
    }


    // 設備設定参照の表示を初期状態へ戻す（再クリックで閉じる挙動用）
    public resetMachineData(): void {
        if (!this._view) {
            return;
        }
        this._view.webview.html = this._getInitialHtml();
    }
    private _getInitialHtml(): string {
        return `
            <!DOCTYPE html>
            <html lang="ja">
            <head>
                <meta charset="UTF-8">
                <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
                <style>
                    body {
                        margin: 0;
                        padding: 10px 15px;
                        color: var(--vscode-editor-foreground);
                        background-color: var(--vscode-editor-backgroundColor);
                        font-family: var(--vscode-font-family);
                    }
                    html, body {
                        height: 100%;
                    }
                    body {
                        display: flex;
                        min-height: 0;
                    }
                    h1 {
                        font-size: 1.1em;
                        margin-top: 0;
                        margin-bottom: 4px;
                        border-bottom: 1px solid var(--vscode-panel-border);
                        padding-bottom: 4px;
                    }
                    .content {
                        display: grid;
                        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                        min-height: 150px;
                        width: 100%;
                        height: 100%;
                        min-height: 0;
                    }
                    .message {
                        color: var(--vscode-descriptionForeground);
                    }
                    .program-state {
                        border-left: 1px solid var(--vscode-widget-border);
                        padding: 0 0 10px 16px;
                    }
                    .program-state .state-row {
                        display: grid;
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                        column-gap: 10px;
                        margin: 0 0 8px;
                    }
                    .program-state .field {
                        display: grid;
                        grid-template-columns: 6.6em 0.6em minmax(0, 1fr);
                        column-gap: 2px;
                        min-width: 0;
                        margin: 0;
                        font-size: 1em;
                    }
                    [data-state="coordinateSystem"] {
                        white-space: nowrap;
                    }
                </style>
            </head>
            <body>
                <div class="content">
                    <section class="message">
                        <p>設備を選択すると Mコード一覧が表示されます。</p>
                    </section>
                    ${this._renderProgramStateHtml()}
                </div>
                <script>
                    window.addEventListener('message', event => {
                        if (event.data.type !== 'programState') return;
                        for (const [key, value] of Object.entries(event.data.state)) {
                            const element = document.querySelector('[data-state="' + key + '"]');
                            if (element) element.textContent = value;
                        }
                    });
                </script>
            </body>
            </html>
        `;
    }
}

