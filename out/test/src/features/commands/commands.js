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
exports.registerCommands = registerCommands;
// 設備データに関連するコマンドを登録する。
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const machineStorage_1 = require("../machine/machineStorage");
// コマンド登録
function registerCommands(context, treeDataProvider, webviewProvider) {
    // 1. 設備名をクリックした際：下部パネルなどの WebviewView へデータを送って表示
    const openMachineCommand = vscode.commands.registerCommand('ncCodeHelper.openMachineJson', async (itemOrName) => {
        let machineName = '';
        if (typeof itemOrName === 'string') {
            machineName = itemOrName;
        }
        else if (itemOrName && typeof itemOrName === 'object') {
            machineName = itemOrName.machineName || itemOrName.label || '';
        }
        if (!machineName) {
            vscode.window.showErrorMessage('設備名を取得できませんでした。');
            return;
        }
        // 同じ設備を連続クリックした場合は、設備設定参照ビューを閉じる（OFF・初期状態へ戻す）
        const openedMachine = context.globalState.get('machineDetailOpenMachine', '');
        if (openedMachine && openedMachine === machineName) {
            await vscode.commands.executeCommand('ncCodeHelperMachineDetailView.focus');
            webviewProvider.resetMachineData();
            await context.globalState.update('machineDetailOpenMachine', '');
            treeDataProvider.refresh();
            return;
        }
        const folder = (0, machineStorage_1.getStorageMachineFolder)(context);
        const jsonPath = path.join(folder, `${machineName}.json`);
        if (!fs.existsSync(jsonPath)) {
            vscode.window.showErrorMessage(`設定ファイルが見つかりません: ${jsonPath}`);
            return;
        }
        try {
            const rawData = fs.readFileSync(jsonPath, 'utf8');
            const data = JSON.parse(rawData);
            // ホバー表示で参照する現在の設備名を保存する。
            await context.globalState.update('activeMachine', machineName);
            // 下部パネルへフォーカス＆更新（第1引数: data, 第2引数: machineName）
            await vscode.commands.executeCommand('ncCodeHelperMachineDetailView.focus');
            webviewProvider.updateMachineData(data, machineName);
            await context.globalState.update('machineDetailOpenMachine', machineName);
            treeDataProvider.refresh();
        }
        catch (err) {
            vscode.window.showErrorMessage(`JSONファイルの読み込みエラー: ${err}`);
        }
    });
    // 2. 「＋ 新規設備を追加...」をクリックした際：エクスプローラーからJSONを選択
    const addMachineCommand = vscode.commands.registerCommand('ncCodeHelper.addMachineJson', async () => {
        const fileUris = await vscode.window.showOpenDialog({
            canSelectFiles: true,
            canSelectFolders: false,
            canSelectMany: false,
            openLabel: '設備JSONとして追加',
            filters: { 'JSON Files': ['json'] }
        });
        if (!fileUris || fileUris.length === 0)
            return;
        const selectedUri = fileUris[0];
        const fileName = path.basename(selectedUri.fsPath);
        const machineName = path.parse(fileName).name;
        const targetFolder = (0, machineStorage_1.getStorageMachineFolder)(context);
        if (!fs.existsSync(targetFolder)) {
            fs.mkdirSync(targetFolder, { recursive: true });
        }
        const targetPath = path.join(targetFolder, fileName);
        if (fs.existsSync(targetPath)) {
            const overwrite = await vscode.window.showWarningMessage(`「${fileName}」は既に存在します。上書きしますか？`, '上書き', 'キャンセル');
            if (overwrite !== '上書き')
                return;
        }
        fs.copyFileSync(selectedUri.fsPath, targetPath);
        vscode.window.showInformationMessage(`設備「${machineName}」を追加しました。`);
        // ツリーの更新と下部表示の切り替え
        treeDataProvider.refresh();
        await vscode.commands.executeCommand('ncCodeHelper.openMachineJson', machineName);
    });
    // 3. 設備データの保存先フォルダを開くコマンド
    const openStorageFolderCommand = vscode.commands.registerCommand('ncCodeHelper.openStorageFolder', async () => {
        const folderPath = (0, machineStorage_1.getStorageMachineFolder)(context);
        if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
        }
        const folderUri = vscode.Uri.file(folderPath);
        await vscode.env.openExternal(folderUri);
    });
    context.subscriptions.push(openMachineCommand, addMachineCommand, openStorageFolderCommand);
}
