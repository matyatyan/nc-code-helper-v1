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
exports.registerOpenViewerCommand = registerOpenViewerCommand;
const vscode = __importStar(require("vscode"));
const ViewerPanel_1 = require("./panels/ViewerPanel");
const machineStorage_1 = require("../machine/machineStorage");
const gcodeParser_1 = require("./gcodeParser");
const macroExpression_1 = require("../shared/macroExpression");
function scanPriorDocumentContext(document, throughLine) {
    const initialMacroVariables = new Map();
    const initialOffsets = new Map();
    let initialCoordinateSystem;
    for (let i = 0; i < throughLine; i++) {
        const line = document.lineAt(i).text;
        if (/(?:^|[^A-Z])O\d+/i.test(line.replace(/\([^)]*(?:\)|$)/g, '').split(';', 1)[0])) {
            initialMacroVariables.clear();
            initialOffsets.clear();
        }
        (0, macroExpression_1.updateMacroVariablesFromLine)(line, initialMacroVariables);
        const coordKey = (0, gcodeParser_1.parseCoordinateSystemKey)(line, initialMacroVariables);
        if (coordKey) {
            initialCoordinateSystem = coordKey;
        }
        const offsetKey = (0, gcodeParser_1.parseG10CoordinateOffsetKey)(line, initialMacroVariables);
        if (offsetKey) {
            const existing = initialOffsets.get(offsetKey) ?? { x: 0, y: 0, z: 0 };
            const xMatch = line.match(/X\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const yMatch = line.match(/Y\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const zMatch = line.match(/Z\s*(\[[^\]]+\]|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?|#\d+)/i);
            const xVal = xMatch ? (0, gcodeParser_1.resolveAxisExpression)(xMatch[1], initialMacroVariables) : undefined;
            const yVal = yMatch ? (0, gcodeParser_1.resolveAxisExpression)(yMatch[1], initialMacroVariables) : undefined;
            const zVal = zMatch ? (0, gcodeParser_1.resolveAxisExpression)(zMatch[1], initialMacroVariables) : undefined;
            initialOffsets.set(offsetKey, {
                x: xVal !== undefined ? xVal : existing.x,
                y: yVal !== undefined ? yVal : existing.y,
                z: zVal !== undefined ? zVal : existing.z
            });
        }
    }
    return { initialOffsets, initialMacroVariables, initialCoordinateSystem };
}
function registerOpenViewerCommand(context) {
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
        const settings = (0, machineStorage_1.getActiveMachineSettings)(context);
        const toolChangeCodes = (0, machineStorage_1.getToolChangeEquivalentCodes)(settings);
        const priorContext = selection.isEmpty
            ? undefined
            : scanPriorDocumentContext(editor.document, selection.start.line);
        ViewerPanel_1.ViewerPanel.createOrShow(context.extensionUri, gcodeText, editor, selection.isEmpty ? 0 : selection.start.line, toolChangeCodes, priorContext);
    };
    context.subscriptions.push(vscode.commands.registerCommand('ncCodeHelper.openViewer', openViewer), vscode.commands.registerCommand('nc-visualizer.openViewer', openViewer), vscode.commands.registerCommand('nc-code-helper-v1.openViewer', openViewer));
}
