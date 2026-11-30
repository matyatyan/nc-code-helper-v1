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
exports.isNcDocument = isNcDocument;
exports.buildNcCodeSequenceRegex = buildNcCodeSequenceRegex;
exports.createNcCodeSequenceMatcher = createNcCodeSequenceMatcher;
const vscode = __importStar(require("vscode"));
// 対象のドキュメントが NC プログラムかどうかを判定する。
// 1. 拡張子チェック (.nc, .gcode, .nd1, .all など)
// 2. 拡張子で判定できない場合、テキスト先頭〜全体の内容パターンで判定
function isNcDocument(document) {
    // 1. 言語IDの判定
    if (document.languageId === 'gcode' || document.languageId === 'nc') {
        return true;
    }
    // 2. 拡張子の判定
    const validExtensions = ['.nc', '.gcode', '.nd1', '.all'];
    const fileName = document.fileName.toLowerCase();
    if (validExtensions.some(ext => fileName.endsWith(ext))) {
        return true;
    }
    // 3. テキスト内容による判定（拡張子が不明・無拡張子・.txtなどの場合）
    if (document.lineCount === 0) {
        return false;
    }
    // 数十MBの大容量ファイルを考慮し、先頭200行のみを取得して高速判定
    const scanLineCount = Math.min(document.lineCount, 200);
    const scanRange = new vscode.Range(0, 0, scanLineCount - 1, document.lineAt(scanLineCount - 1).text.length);
    const text = document.getText(scanRange);
    // 空ファイルは対象外
    if (!text.trim()) {
        return false;
    }
    // NCプログラム特有のパターン群
    // G/Mコードは「G1X10」や「M6T1」のような連続記述が多いため、\b だけでは
    // 連続した字句を拾い切れないことがある。前後の区切りを緩めて実際のG-code表記を拾う。
    const ncPatterns = [
        /%/, // テープ開始/終了記号 %
        /(?:^|\s|[;])O\d{4,5}(?:\b|$)/im, // プログラム番号 O1234 または O12345
        /(?:^|[^A-Za-z0-9_])G0?[0-3](?=[A-Za-z0-9]|$)/i, // G00, G01, G02, G03
        /(?:^|[^A-Za-z0-9_])M0?[123689](?=[A-Za-z0-9]|$)/i, // M01, M02, M03, M06, M08, M09, M30
        /(?:^|[^A-Za-z0-9_])G43\s*H\d+/i, // G43 Hコード
        /(?:^|\s)N\d+(?:\b|$)/im, // シーケンス番号 N100 等
        /#\d{3,}\s*=/ // マクロ変数定義 #500= 等
    ];
    // マッチしたパターンの数をカウント（誤判定を防ぐため2つ以上合致でNCと認定）
    let matchCount = 0;
    for (const pattern of ncPatterns) {
        if (pattern.test(text)) {
            matchCount++;
            if (matchCount >= 2) {
                return true;
            }
        }
    }
    return false;
}
function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function buildNcCodeSequenceRegex(code) {
    const normalized = String(code).toUpperCase().replace(/\s+/g, '');
    const parts = normalized.match(/[A-Z]+[0-9.+-]+/g);
    if (!parts || parts.length === 0) {
        return null;
    }
    const patternParts = parts.map(part => {
        const match = part.match(/^([A-Z]+)([0-9.+-]+)$/);
        if (!match) {
            return escapeRegExp(part);
        }
        const [, letters, digits] = match;
        return `${escapeRegExp(letters)}\\s*${escapeRegExp(digits)}`;
    });
    // 末尾は数字が続く場合のみ除外し、M6T1 / G65P9000T1 のような連結は許可する。
    const pattern = `(?:^|[^A-Z0-9_])${patternParts.join('\\s*')}(?=[^0-9.+-]|$)`;
    return new RegExp(pattern, 'i');
}
function createNcCodeSequenceMatcher(codes) {
    const normalizedCodes = Array.from(new Set(codes.map(code => String(code).trim()).filter(code => code.length > 0)));
    const regexes = normalizedCodes
        .map(buildNcCodeSequenceRegex)
        .filter((regex) => regex !== null);
    return (codeText) => regexes.some(regex => regex.test(codeText));
}
