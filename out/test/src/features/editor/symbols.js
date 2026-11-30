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
exports.registerDocumentSymbolProvider = registerDocumentSymbolProvider;
const vscode = __importStar(require("vscode"));
function registerDocumentSymbolProvider(context) {
    const provider = vscode.languages.registerDocumentSymbolProvider({ language: 'gcode' }, {
        provideDocumentSymbols(document) {
            const text = document.getText();
            const symbolRegex = /^([Oo]\d+|[Nn]\d+)(.*)/gm;
            let rawMatches = [];
            let match;
            while ((match = symbolRegex.exec(text)) !== null) {
                const matchedText = match[1];
                const lineComment = match[2].trim();
                const line = document.lineAt(document.positionAt(match.index).line);
                const isO = matchedText.toUpperCase().startsWith('O');
                const name = lineComment ? `${matchedText} ${lineComment}` : matchedText;
                rawMatches.push({
                    name,
                    isO,
                    lineIndex: line.lineNumber,
                    lineRange: line.range
                });
            }
            const rootSymbols = [];
            let currentParentO = null;
            for (let i = 0; i < rawMatches.length; i++) {
                const current = rawMatches[i];
                let endLineIndex = document.lineCount - 1;
                if (i + 1 < rawMatches.length) {
                    endLineIndex = rawMatches[i + 1].lineIndex - 1;
                    if (endLineIndex < current.lineIndex) {
                        endLineIndex = current.lineIndex;
                    }
                }
                const startPos = current.lineRange.start;
                const endPos = document.lineAt(endLineIndex).range.end;
                const fullRange = new vscode.Range(startPos, endPos);
                const symbol = new vscode.DocumentSymbol(current.name, 'NC Block', current.isO ? vscode.SymbolKind.Class : vscode.SymbolKind.Method, fullRange, current.lineRange);
                if (current.isO) {
                    rootSymbols.push(symbol);
                    currentParentO = symbol;
                }
                else {
                    if (currentParentO) {
                        if (!currentParentO.children) {
                            currentParentO.children = [];
                        }
                        currentParentO.children.push(symbol);
                        if (symbol.range.end.isAfter(currentParentO.range.end)) {
                            currentParentO.range = new vscode.Range(currentParentO.range.start, symbol.range.end);
                        }
                    }
                    else {
                        rootSymbols.push(symbol);
                    }
                }
            }
            return rootSymbols;
        }
    });
    context.subscriptions.push(provider);
}
