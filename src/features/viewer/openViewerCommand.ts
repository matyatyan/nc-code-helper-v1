import * as vscode from 'vscode';
import { ViewerPanel } from './panels/ViewerPanel';
import { getActiveMachineSettings, getToolChangeEquivalentCodes } from '../machine/machineStorage';
import {
    Offset3D,
    parseCoordinateSystemKey,
    parseG10CoordinateOffsetKey,
    resolveAxisExpression
} from './gcodeParser';
import { updateMacroVariablesFromLine } from '../shared/macroExpression';

function scanPriorDocumentContext(document: vscode.TextDocument, throughLine: number): {
    initialOffsets: Map<string, Offset3D>;
    initialMacroVariables: Map<number, number>;
    initialCoordinateSystem?: string;
} {
    const initialMacroVariables = new Map<number, number>();
    const initialOffsets = new Map<string, Offset3D>();
    let initialCoordinateSystem: string | undefined;

    for (let i = 0; i < throughLine; i++) {
        const line = document.lineAt(i).text;
        if (/(?:^|[^A-Z])O\d+/i.test(line.replace(/\([^)]*(?:\)|$)/g, '').split(';', 1)[0])) {
            initialMacroVariables.clear();
            initialOffsets.clear();
        }
        updateMacroVariablesFromLine(line, initialMacroVariables);
        const coordKey = parseCoordinateSystemKey(line, initialMacroVariables);
        if (coordKey) {
            initialCoordinateSystem = coordKey;
        }
        const offsetKey = parseG10CoordinateOffsetKey(line, initialMacroVariables);
        if (offsetKey) {
            const existing = initialOffsets.get(offsetKey) ?? { x: 0, y: 0, z: 0 };
            const xMatch = line.match(/X\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const yMatch = line.match(/Y\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const zMatch = line.match(/Z\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const xVal = xMatch ? resolveAxisExpression(xMatch[1], initialMacroVariables) : undefined;
            const yVal = yMatch ? resolveAxisExpression(yMatch[1], initialMacroVariables) : undefined;
            const zVal = zMatch ? resolveAxisExpression(zMatch[1], initialMacroVariables) : undefined;
            initialOffsets.set(offsetKey, {
                x: xVal !== undefined ? xVal : existing.x,
                y: yVal !== undefined ? yVal : existing.y,
                z: zVal !== undefined ? zVal : existing.z
            });
        }
    }

    return { initialOffsets, initialMacroVariables, initialCoordinateSystem };
}

export function registerOpenViewerCommand(context: vscode.ExtensionContext) {
    const openViewer = () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('アクティブなエディタがありません。');
            return;
        }

        const selection = editor.selection;
        const gcodeText = selection.isEmpty ? editor.document.getText() : editor.document.getText(selection);

        if (!gcodeText || gcodeText.trim() === '') {
            vscode.window.showWarningMessage('軌跡を描画したいNCコードを範囲選択してください。');
            return;
        }

        const settings = getActiveMachineSettings(context);
        const toolChangeCodes = getToolChangeEquivalentCodes(settings);
        const priorContext = selection.isEmpty
            ? undefined
            : scanPriorDocumentContext(editor.document, selection.start.line);

        ViewerPanel.createOrShow(
            context.extensionUri,
            gcodeText,
            editor,
            selection.isEmpty ? 0 : selection.start.line,
            toolChangeCodes,
            priorContext
        );
    };

    context.subscriptions.push(
        vscode.commands.registerCommand('ncCodeHelper.openViewer', openViewer),
        vscode.commands.registerCommand('nc-visualizer.openViewer', openViewer),
        vscode.commands.registerCommand('nc-code-helper-v1.openViewer', openViewer)
    );
}
