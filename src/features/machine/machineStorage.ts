import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export interface MachineSettings {
    machine: string;
    description?: string;
    version?: string;
    mCodes?: Record<string, string>;
    /**
     * M06(工具交換)と同様の機能コード。
     * 例: ["M06", "M6", "G65P9999"]
     */
    toolChangeEquivalentCodes?: string[];
}

function normalizeNcCode(value: string): string {
    return String(value).toUpperCase().replace(/\s+/g, '');
}

// 設備データの保存先フォルダを作成し、パスを返す。
export function getStorageMachineFolder(context: vscode.ExtensionContext): string {
    const storagePath = context.globalStorageUri.fsPath;
    const machineFolder = path.join(storagePath, 'machines');

    if (!fs.existsSync(machineFolder)) {
        fs.mkdirSync(machineFolder, { recursive: true });
    }

    const samplePath = path.join(machineFolder, 'sample.json');
    const sampleData: MachineSettings = {
        machine: 'sample',
        description: 'マシニングセンタ用 設備設定サンプル',
        version: '1.0.0',
        // ※ここは Mコードに限らず、任意の「コード → 説明」辞書として扱う
        mCodes: {
            M00: 'プログラムストップ',
            M01: 'オプショナルストップ',
            M02: 'プログラム終了',
            M03: '主軸正転',
            M04: '主軸逆転',
            M05: '主軸停止',
            M06: '工具交換（ATC）',
            M08: 'クーラント ON',
            M09: 'クーラント OFF',
            G65P9999: '工具交換（M06相当）'
        },
        // サンプルの工具交換トリガー例
        toolChangeEquivalentCodes: ['G65P9999']
    };

    if (!fs.existsSync(samplePath)) {
        fs.writeFileSync(samplePath, JSON.stringify(sampleData, null, 2), 'utf8');
        return machineFolder;
    }

    // 既存の sample.json が古い場合に、足りない項目だけ補完する（ユーザーの変更は維持）
    try {
        const rawData = fs.readFileSync(samplePath, 'utf8');
        const existing = JSON.parse(rawData) as Partial<MachineSettings>;

        let changed = false;

        if (!existing.mCodes || typeof existing.mCodes !== 'object') {
            existing.mCodes = {};
            changed = true;
        }

        const existingCodes = existing.mCodes as Record<string, unknown>;
        const existingNormalizedKeys = new Set(Object.keys(existingCodes).map(normalizeNcCode));
        for (const [code, desc] of Object.entries(sampleData.mCodes || {})) {
            if (!existingNormalizedKeys.has(normalizeNcCode(code))) {
                existingCodes[code] = desc;
                changed = true;
            }
        }

        if (!Array.isArray(existing.toolChangeEquivalentCodes)) {
            existing.toolChangeEquivalentCodes = [];
            changed = true;
        }

        const existingToolChange = new Set(existing.toolChangeEquivalentCodes.map(normalizeNcCode));
        for (const code of sampleData.toolChangeEquivalentCodes || []) {
            if (!existingToolChange.has(normalizeNcCode(code))) {
                existing.toolChangeEquivalentCodes.push(code);
                changed = true;
            }
        }

        if (!existing.machine) {
            existing.machine = sampleData.machine;
            changed = true;
        }
        if (!existing.description) {
            existing.description = sampleData.description;
            changed = true;
        }
        if (!existing.version) {
            existing.version = sampleData.version;
            changed = true;
        }

        if (changed) {
            fs.writeFileSync(samplePath, JSON.stringify(existing, null, 2), 'utf8');
        }
    } catch (error) {
        console.error('[NC Code Helper] Failed to migrate sample machine settings: ' + samplePath, error);
    }

    return machineFolder;
}

export function getActiveMachineName(context: vscode.ExtensionContext): string {
    return context.globalState.get<string>('activeMachine', 'sample');
}

export function readMachineSettings(
    context: vscode.ExtensionContext,
    machineName: string
): MachineSettings | undefined {
    const folder = getStorageMachineFolder(context);
    const jsonPath = path.join(folder, machineName + '.json');
    if (!fs.existsSync(jsonPath)) {
        return undefined;
    }

    try {
        const rawData = fs.readFileSync(jsonPath, 'utf8');
        return JSON.parse(rawData) as MachineSettings;
    } catch (error) {
        console.error('[NC Code Helper] Failed to read machine settings: ' + jsonPath, error);
        return undefined;
    }
}

export function getActiveMachineSettings(context: vscode.ExtensionContext): MachineSettings | undefined {
    return readMachineSettings(context, getActiveMachineName(context));
}

export function getToolChangeEquivalentCodes(settings?: MachineSettings): string[] {
    const defaults = ['M06', 'M6'];
    const extra = Array.isArray(settings?.toolChangeEquivalentCodes)
        ? settings!.toolChangeEquivalentCodes
        : [];

    const merged = [...defaults, ...extra]
        .map(code => String(code).trim())
        .filter(code => code.length > 0);

    return Array.from(new Set(merged));
}
