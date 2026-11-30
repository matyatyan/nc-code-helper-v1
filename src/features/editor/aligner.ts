// CNCコード整列・短縮
import * as vscode from 'vscode';
import { evaluateMacroExpression, stripNcComments, updateMacroVariablesFromLine } from '../shared/macroExpression';

// 整列前後のコードを差分表示する仮想ドキュメントプロバイダ。
class NCAlignDiffProvider implements vscode.TextDocumentContentProvider {
    static scheme = 'nc-align-diff';
    private _onDidChange = new vscode.EventEmitter<vscode.Uri>();
    readonly onDidChange = this._onDidChange.event;

    private contents = new Map<string, string>();

    set(uri: vscode.Uri, content: string) {
        this.contents.set(uri.toString(), content);
        this._onDidChange.fire(uri);
    }

    provideTextDocumentContent(uri: vscode.Uri): string {
        return this.contents.get(uri.toString()) ?? '';
    }
}

// CNCコード整列・短縮コマンドの登録
export function registerCncAligner(context: vscode.ExtensionContext) {
    const diffProvider = new NCAlignDiffProvider();
    context.subscriptions.push(
        vscode.workspace.registerTextDocumentContentProvider(NCAlignDiffProvider.scheme, diffProvider)
    );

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
function formatAndShortenNcCode(targetText: string): string {
    const lines = targetText.split(/\r?\n/);
    const variables = new Map<number, number>();
    const skippedLines = new Set<number>();
    const jumpToLabel = (label: string, gotoLineIndex: number): number => {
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
        if (/#\d+\s*=/.test(stripNcComments(trimmed))) {
            updateMacroVariablesFromLine(trimmed, variables);
            continue;
        }

        // 2. IF[...]GOTO... のような条件付きジャンプの評価（現在の変数マップを使用）
        const ifGotoMatch = /IF\s*\[(.*)\]\s*GOTO\s*([0-9A-Z]+)/i.exec(stripNcComments(trimmed));
        if (ifGotoMatch) {
            const condition = ifGotoMatch[1];
            let bracketDepth = 0;
            let comparison: { index: number; operator: string } | undefined;

            for (let position = 0; position < condition.length; position++) {
                if (condition[position] === '[') bracketDepth++;
                else if (condition[position] === ']') bracketDepth--;
                if (bracketDepth !== 0) continue;

                const match = /^(EQ|NE|GT|LT|GE|LE)\b/i.exec(condition.slice(position));
                if (match && !/[A-Z]/i.test(condition[position - 1] ?? '')) {
                    comparison = { index: position, operator: match[1].toUpperCase() };
                    break;
                }
            }
            if (!comparison) {
                continue;
            }

            const left = evaluateMacroExpression(condition.slice(0, comparison.index), variables);
            const right = evaluateMacroExpression(
                condition.slice(comparison.index + comparison.operator.length),
                variables
            );
            if (left === undefined || right === undefined) {
                continue;
            }

            let conditionMet = false;
            switch (comparison.operator) {
                case 'EQ': conditionMet = left === right; break;
                case 'NE': conditionMet = left !== right; break;
                case 'GT': conditionMet = left > right; break;
                case 'LT': conditionMet = left < right; break;
                case 'GE': conditionMet = left >= right; break;
                case 'LE': conditionMet = left <= right; break;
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
    const processedLines: string[] = [];
    for (let i = 0; i < lines.length; i++) {
        if (skippedLines.has(i)) {
            continue;
        }
        processedLines.push(lines[i]);
    }

    // 5. 各行の基本的なフォーマット整列（スペースは除去しない）
    return processedLines.map(line => {
        if (!line.trim()) return '';

        return line
            .replace(/\bIF\s*\[/gi, 'IF[')
            .replace(/\s*,\s*/g, ', ');
    }).join('\n');
}