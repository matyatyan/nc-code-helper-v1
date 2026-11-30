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
exports.registerSequenceTimeHints = registerSequenceTimeHints;
const vscode = __importStar(require("vscode"));
const utils_1 = require("../shared/utils");
const machineStorage_1 = require("../machine/machineStorage");
const sequenceTimeAnalyzer_1 = require("./sequenceTimeAnalyzer");
// 時間解析結果をエディタの Inlay Hint として表示する。
function formatSeconds(seconds, unknown) {
    if (unknown) {
        return '—';
    }
    if (seconds >= 60) {
        const minutes = Math.floor(seconds / 60);
        return `${minutes}分${(seconds % 60).toFixed(1)}秒`;
    }
    return `${seconds.toFixed(1)}秒`;
}
// エディタ上にシーケンスとプログラムの所要時間を表示する。
class SequenceTimeInlayHintsProvider {
    constructor(context) {
        this.context = context;
        this.changeEmitter = new vscode.EventEmitter();
        this.onDidChangeInlayHints = this.changeEmitter.event;
        this.cache = new Map();
    }
    provideInlayHints(document, range) {
        if (!(0, utils_1.isNcDocument)(document)) {
            return [];
        }
        const uriKey = document.uri.toString();
        const cached = this.cache.get(uriKey);
        let sequences;
        let programSummaries;
        if (cached && cached.version === document.version) {
            sequences = cached.sequences;
            programSummaries = cached.programSummaries;
        }
        else {
            const toolChangeCodes = (0, machineStorage_1.getToolChangeEquivalentCodes)((0, machineStorage_1.getActiveMachineSettings)(this.context));
            sequences = (0, sequenceTimeAnalyzer_1.analyzeSequences)(document, toolChangeCodes);
            programSummaries = (0, sequenceTimeAnalyzer_1.analyzePrograms)(document, sequences);
            this.cache.set(uriKey, {
                version: document.version,
                sequences,
                programSummaries
            });
        }
        const hints = [];
        // 1. 各シーケンスNごとのヒント
        for (const sequence of sequences) {
            if (sequence.line >= range.start.line && sequence.line <= range.end.line) {
                const label = `早送り ${formatSeconds(sequence.rapidSeconds, sequence.rapidUnknown)} / 切削 ${formatSeconds(sequence.cuttingSeconds, sequence.cuttingUnknown)} / 合計 ${formatSeconds(sequence.totalSeconds, sequence.rapidUnknown || sequence.cuttingUnknown)}`;
                const hint = new vscode.InlayHint(new vscode.Position(sequence.line, document.lineAt(sequence.line).text.length), label, vscode.InlayHintKind.Type);
                hint.paddingLeft = true;
                hints.push(hint);
            }
        }
        // 2. 各O番行の総合時間のヒント
        for (const prog of programSummaries) {
            if (prog.line >= range.start.line && prog.line <= range.end.line) {
                const label = `【${prog.programNumber} 総合】早送り ${formatSeconds(prog.rapidSeconds, prog.rapidUnknown)} / 切削 ${formatSeconds(prog.cuttingSeconds, prog.cuttingUnknown)} / 合計 ${formatSeconds(prog.totalSeconds, prog.rapidUnknown || prog.cuttingUnknown)}`;
                const hint = new vscode.InlayHint(new vscode.Position(prog.line, document.lineAt(prog.line).text.length), label, vscode.InlayHintKind.Parameter);
                hint.paddingLeft = true;
                hints.push(hint);
            }
        }
        return hints;
    }
    dispose() {
        this.cache.clear();
        this.changeEmitter.dispose();
    }
    refresh() {
        this.cache.clear();
        this.changeEmitter.fire();
    }
    clearDocumentCache(uri) {
        this.cache.delete(uri.toString());
    }
}
// インレイヒントプロバイダと設定変更イベントを登録する。
function registerSequenceTimeHints(context) {
    const provider = new SequenceTimeInlayHintsProvider(context);
    context.subscriptions.push(vscode.languages.registerInlayHintsProvider([{ language: 'gcode' }, { language: 'nc' }], provider), provider, vscode.workspace.onDidChangeConfiguration(event => {
        if (event.affectsConfiguration('ncCodeHelper.rapidTraverseRate')) {
            provider.refresh();
        }
    }), vscode.workspace.onDidCloseTextDocument(doc => {
        provider.clearDocumentCache(doc.uri);
    }));
}
