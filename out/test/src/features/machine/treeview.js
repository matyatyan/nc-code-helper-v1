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
exports.ColorTreeDataProvider = exports.MachineTreeDataProvider = exports.CategoryTreeItem = void 0;
exports.registerTreeview = registerTreeview;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const categories_1 = require("./categories");
const machineStorage_1 = require("./machineStorage");
// ツリービュー（サイドバー）の各ノード要素を表現
class CategoryTreeItem extends vscode.TreeItem {
    constructor(label, collapsibleState, category, isEnabled, machineName, isAddButton) {
        super(label, collapsibleState);
        this.label = label;
        this.collapsibleState = collapsibleState;
        this.category = category;
        this.machineName = machineName;
        this.isAddButton = isAddButton;
        // 1: 新規設備(JSON)追加ボタン
        if (isAddButton) {
            this.iconPath = new vscode.ThemeIcon('add');
            this.tooltip = '新しい設備Mコード定義(JSON)を追加';
            this.contextValue = 'addMachineItem';
            this.command = {
                command: 'ncCodeHelper.addMachineJson',
                title: 'Add Machine JSON'
            };
        }
        // 2: NCコード表示色カテゴリ
        else if (category) {
            this.iconPath = new vscode.ThemeIcon(category.icon);
            this.tooltip = `${category.label} のハイライト表示切替`;
            // カラー設定側は有効・無効切り替え用チェックボックスを保持
            this.checkboxState = isEnabled
                ? vscode.TreeItemCheckboxState.Checked
                : vscode.TreeItemCheckboxState.Unchecked;
            this.contextValue = 'categoryItem';
        }
        // 3: 各設備のJSON定義（クリック動作を優先するためチェックボックスを排斥）
        else if (machineName) {
            this.iconPath = new vscode.ThemeIcon('wrench');
            this.tooltip = `クリックして ${machineName} のMコード一覧を表示`;
            this.contextValue = 'machineItem';
            // チェックボックスを設定せず、クリック時にコマンドを実行できるようにする。
            this.command = {
                command: 'ncCodeHelper.openMachineJson',
                title: 'Open Machine JSON',
                arguments: [machineName]
            };
        }
    }
}
exports.CategoryTreeItem = CategoryTreeItem;
// 設備一覧を表示する TreeDataProvider。
class MachineTreeDataProvider {
    constructor(context) {
        this.context = context;
        this._onDidChangeTreeData = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChangeTreeData.event;
    }
    refresh() {
        this._onDidChangeTreeData.fire();
    }
    getTreeItem(element) {
        return element;
    }
    getChildren(element) {
        if (element)
            return [];
        const folder = (0, machineStorage_1.getStorageMachineFolder)(this.context);
        const items = [];
        // 専用フォルダ内の .json ファイルをすべて一覧表示
        if (fs.existsSync(folder)) {
            const files = fs.readdirSync(folder).filter(file => file.endsWith('.json'));
            const openedMachine = this.context.globalState.get('machineDetailOpenMachine', '');
            files.forEach(file => {
                const machineName = path.basename(file, '.json');
                const isSelected = openedMachine === machineName;
                const item = new CategoryTreeItem(machineName, vscode.TreeItemCollapsibleState.None, undefined, undefined, machineName, false);
                if (isSelected) {
                    item.description = 'ON';
                    item.iconPath = new vscode.ThemeIcon('check');
                    item.tooltip = `設備「${machineName}」が選択中（ON）です。クリックするとOFFになります。`;
                }
                else {
                    item.iconPath = new vscode.ThemeIcon('wrench');
                    item.tooltip = `クリックして ${machineName} のMコード参照をONにする`;
                }
                items.push(item);
            });
        }
        // 末尾に「新規追加」ボタンを配置
        items.push(new CategoryTreeItem('新規設備を追加...', vscode.TreeItemCollapsibleState.None, undefined, undefined, undefined, true));
        return items;
    }
}
exports.MachineTreeDataProvider = MachineTreeDataProvider;
// NC カラー表示設定を表示する TreeDataProvider。
class ColorTreeDataProvider {
    constructor(context) {
        this.context = context;
        this._onDidChangeTreeData = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChangeTreeData.event;
    }
    refresh() {
        this._onDidChangeTreeData.fire();
    }
    getTreeItem(element) {
        return element;
    }
    getChildren(element) {
        if (element)
            return [];
        const config = vscode.workspace.getConfiguration('ncCodeHelper');
        return categories_1.categories.map(cat => {
            const isEnabled = config.get(cat.key, true);
            return new CategoryTreeItem(cat.label, vscode.TreeItemCollapsibleState.None, cat, isEnabled);
        });
    }
}
exports.ColorTreeDataProvider = ColorTreeDataProvider;
// 設備一覧とカラー設定のツリービューを登録する。
function registerTreeview(context) {
    const machineDataProvider = new MachineTreeDataProvider(context);
    const colorDataProvider = new ColorTreeDataProvider(context);
    // 1. 設備一覧ビューの登録
    const machineTreeView = vscode.window.createTreeView('ncCodeHelperMachinesView', {
        treeDataProvider: machineDataProvider,
        showCollapseAll: false
    });
    context.subscriptions.push(machineTreeView);
    // 設備のチェックボックス変更ハンドラ
    context.subscriptions.push(machineTreeView.onDidChangeCheckboxState(async (event) => {
        let selectedMachines = context.globalState.get('selectedMachines', []);
        for (const [item, state] of event.items) {
            if (item.machineName) {
                if (state === vscode.TreeItemCheckboxState.Checked) {
                    if (!selectedMachines.includes(item.machineName)) {
                        selectedMachines.push(item.machineName);
                    }
                }
                else {
                    selectedMachines = selectedMachines.filter(name => name !== item.machineName);
                }
            }
        }
        await context.globalState.update('selectedMachines', selectedMachines);
        machineDataProvider.refresh();
    }));
    // 2. カラー表示設定ビューの登録
    const colorTreeView = vscode.window.createTreeView('ncCodeHelperCategoryView', {
        treeDataProvider: colorDataProvider,
        showCollapseAll: false
    });
    context.subscriptions.push(colorTreeView);
    context.subscriptions.push(colorTreeView.onDidChangeCheckboxState(async (event) => {
        const config = vscode.workspace.getConfiguration('ncCodeHelper');
        for (const [item, state] of event.items) {
            if (item.category) {
                const isChecked = state === vscode.TreeItemCheckboxState.Checked;
                await config.update(item.category.key, isChecked, vscode.ConfigurationTarget.Global);
            }
        }
    }));
    return { machineDataProvider, colorDataProvider };
}
