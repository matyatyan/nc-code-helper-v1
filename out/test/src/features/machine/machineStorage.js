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
exports.getStorageMachineFolder = getStorageMachineFolder;
exports.getActiveMachineName = getActiveMachineName;
exports.readMachineSettings = readMachineSettings;
exports.getActiveMachineSettings = getActiveMachineSettings;
exports.getToolChangeEquivalentCodes = getToolChangeEquivalentCodes;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function normalizeNcCode(value) {
    return String(value).toUpperCase().replace(/\s+/g, '');
}
// 設備データの保存先フォルダを作成し、パスを返す。
function getStorageMachineFolder(context) {
    const storagePath = context.globalStorageUri.fsPath;
    const machineFolder = path.join(storagePath, 'machines');
    if (!fs.existsSync(machineFolder)) {
        fs.mkdirSync(machineFolder, { recursive: true });
    }
    const samplePath = path.join(machineFolder, 'sample.json');
    const sampleData = {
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
        const existing = JSON.parse(rawData);
        let changed = false;
        if (!existing.mCodes || typeof existing.mCodes !== 'object') {
            existing.mCodes = {};
            changed = true;
        }
        const existingCodes = existing.mCodes;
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
    }
    catch (error) {
        console.error('[NC Code Helper] Failed to migrate sample machine settings: ' + samplePath, error);
    }
    return machineFolder;
}
function getActiveMachineName(context) {
    return context.globalState.get('activeMachine', 'sample');
}
function readMachineSettings(context, machineName) {
    const folder = getStorageMachineFolder(context);
    const jsonPath = path.join(folder, machineName + '.json');
    if (!fs.existsSync(jsonPath)) {
        return undefined;
    }
    try {
        const rawData = fs.readFileSync(jsonPath, 'utf8');
        return JSON.parse(rawData);
    }
    catch (error) {
        console.error('[NC Code Helper] Failed to read machine settings: ' + jsonPath, error);
        return undefined;
    }
}
function getActiveMachineSettings(context) {
    return readMachineSettings(context, getActiveMachineName(context));
}
function getToolChangeEquivalentCodes(settings) {
    const defaults = ['M06', 'M6'];
    const extra = Array.isArray(settings?.toolChangeEquivalentCodes)
        ? settings.toolChangeEquivalentCodes
        : [];
    const merged = [...defaults, ...extra]
        .map(code => String(code).trim())
        .filter(code => code.length > 0);
    return Array.from(new Set(merged));
}
