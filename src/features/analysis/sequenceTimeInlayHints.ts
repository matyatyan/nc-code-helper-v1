import * as vscode from 'vscode';
import { isNcDocument } from '../shared/utils';
import { getActiveMachineSettings, getToolChangeEquivalentCodes } from '../machine/machineStorage';
import { analyzePrograms, analyzeSequences, ProgramSummary, SequenceTime } from './sequenceTimeAnalyzer';

interface CacheEntry {
    version: number;
    sequences: SequenceTime[];
    programSummaries: ProgramSummary[];
}

// 時間解析結果をエディタの Inlay Hint として表示する。
function formatSeconds(seconds: number, unknown: boolean): string {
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
class SequenceTimeInlayHintsProvider implements vscode.InlayHintsProvider {
    constructor(private readonly context: vscode.ExtensionContext) {}
    private readonly changeEmitter = new vscode.EventEmitter<void>();
    public readonly onDidChangeInlayHints = this.changeEmitter.event;
    private cache = new Map<string, CacheEntry>();

    public provideInlayHints(
        document: vscode.TextDocument,
        range: vscode.Range
    ): vscode.InlayHint[] {
        if (!isNcDocument(document)) {
            return [];
        }

        const uriKey = document.uri.toString();
        const cached = this.cache.get(uriKey);
        let sequences: SequenceTime[];
        let programSummaries: ProgramSummary[];

        if (cached && cached.version === document.version) {
            sequences = cached.sequences;
            programSummaries = cached.programSummaries;
        } else {
            const toolChangeCodes = getToolChangeEquivalentCodes(getActiveMachineSettings(this.context));
            sequences = analyzeSequences(document, toolChangeCodes);
            programSummaries = analyzePrograms(document, sequences);
            this.cache.set(uriKey, {
                version: document.version,
                sequences,
                programSummaries
            });
        }
        const hints: vscode.InlayHint[] = [];

        // 1. 各シーケンスNごとのヒント
        for (const sequence of sequences) {
            if (sequence.line >= range.start.line && sequence.line <= range.end.line) {
                const label = `早送り ${formatSeconds(sequence.rapidSeconds, sequence.rapidUnknown)} / 切削 ${formatSeconds(sequence.cuttingSeconds, sequence.cuttingUnknown)} / 合計 ${formatSeconds(sequence.totalSeconds, sequence.rapidUnknown || sequence.cuttingUnknown)}`;
                const hint = new vscode.InlayHint(
                    new vscode.Position(sequence.line, document.lineAt(sequence.line).text.length),
                    label,
                    vscode.InlayHintKind.Type
                );
                hint.paddingLeft = true;
                hints.push(hint);
            }
        }

        // 2. 各O番行の総合時間のヒント
        for (const prog of programSummaries) {
            if (prog.line >= range.start.line && prog.line <= range.end.line) {
                const label = `【${prog.programNumber} 総合】早送り ${formatSeconds(prog.rapidSeconds, prog.rapidUnknown)} / 切削 ${formatSeconds(prog.cuttingSeconds, prog.cuttingUnknown)} / 合計 ${formatSeconds(prog.totalSeconds, prog.rapidUnknown || prog.cuttingUnknown)}`;
                const hint = new vscode.InlayHint(
                    new vscode.Position(prog.line, document.lineAt(prog.line).text.length),
                    label,
                    vscode.InlayHintKind.Parameter
                );
                hint.paddingLeft = true;
                hints.push(hint);
            }
        }

        return hints;
    }

    public dispose(): void {
        this.cache.clear();
        this.changeEmitter.dispose();
    }

    public refresh(): void {
        this.cache.clear();
        this.changeEmitter.fire();
    }

    public clearDocumentCache(uri: vscode.Uri): void {
        this.cache.delete(uri.toString());
    }
}

// インレイヒントプロバイダと設定変更イベントを登録する。
export function registerSequenceTimeHints(context: vscode.ExtensionContext): void {
    const provider = new SequenceTimeInlayHintsProvider(context);
    context.subscriptions.push(
        vscode.languages.registerInlayHintsProvider(
            [{ language: 'gcode' }, { language: 'nc' }],
            provider
        ),
        provider,
        vscode.workspace.onDidChangeConfiguration(event => {
            if (event.affectsConfiguration('ncCodeHelper.rapidTraverseRate')) {
                provider.refresh();
            }
        }),
        vscode.workspace.onDidCloseTextDocument(doc => {
            provider.clearDocumentCache(doc.uri);
        })
    );
}