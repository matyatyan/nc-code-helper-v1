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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const strict_1 = __importDefault(require("node:assert/strict"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const macroFoldingUtils_1 = require("../src/features/editor/macroFoldingUtils");
(0, node_test_1.describe)('macroFoldingUtils', () => {
    (0, node_test_1.describe)('G65 / G66 / G67 detection', () => {
        (0, node_test_1.it)('should detect G65 macro call with various formats', () => {
            strict_1.default.equal((0, macroFoldingUtils_1.isG65Line)('G65 P1000 A1.0 B2.0'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG65Line)('G065 P1000'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG65Line)('G65P9010'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG65Line)('N100 G65 P500 (CALL SUB)'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG65Line)('(G65 P1000 IN COMMENT)'), false);
            strict_1.default.equal((0, macroFoldingUtils_1.isG65Line)('G00 X100. Y100.'), false);
        });
        (0, node_test_1.it)('should detect G66 modal macro call', () => {
            strict_1.default.equal((0, macroFoldingUtils_1.isG66Line)('G66 P2000 Z-5.0 R1.0 F100'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG66Line)('G066 P2000'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG66Line)('G66P2000'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG66Line)('(G66 P2000)'), false);
            strict_1.default.equal((0, macroFoldingUtils_1.isG66Line)('G65 P2000'), false);
        });
        (0, node_test_1.it)('should detect G67 modal macro cancel', () => {
            strict_1.default.equal((0, macroFoldingUtils_1.isG67Line)('G67'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG67Line)('G067'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG67Line)('N200 G67 (CANCEL)'), true);
            strict_1.default.equal((0, macroFoldingUtils_1.isG67Line)('(G67 CANCEL)'), false);
            strict_1.default.equal((0, macroFoldingUtils_1.isG67Line)('G66 P2000'), false);
        });
    });
    (0, node_test_1.describe)('extractProgramNumber', () => {
        (0, node_test_1.it)('should extract P number correctly', () => {
            strict_1.default.equal((0, macroFoldingUtils_1.extractProgramNumber)('G65 P1000 A1.0'), '1000');
            strict_1.default.equal((0, macroFoldingUtils_1.extractProgramNumber)('G65P9010'), '9010');
            strict_1.default.equal((0, macroFoldingUtils_1.extractProgramNumber)('G66 P0100 Z-5.'), '100');
            strict_1.default.equal((0, macroFoldingUtils_1.extractProgramNumber)('G65 P 1234'), '1234');
            strict_1.default.equal((0, macroFoldingUtils_1.extractProgramNumber)('G65 A1.0 B2.0'), undefined);
        });
    });
    (0, node_test_1.describe)('Fold marker parsing', () => {
        (0, node_test_1.it)('should create and parse start/end markers', () => {
            const start = (0, macroFoldingUtils_1.makeFoldStartMarker)('1000', '同一ファイル (行 10)');
            const end = (0, macroFoldingUtils_1.makeFoldEndMarker)('1000');
            const startParsed = (0, macroFoldingUtils_1.parseFoldStartMarker)(start);
            strict_1.default.equal(startParsed.isStart, true);
            strict_1.default.equal(startParsed.programNumber, '1000');
            strict_1.default.equal(startParsed.source, '同一ファイル (行 10)');
            const endParsed = (0, macroFoldingUtils_1.parseFoldEndMarker)(end);
            strict_1.default.equal(endParsed.isEnd, true);
            strict_1.default.equal(endParsed.programNumber, '1000');
        });
    });
    (0, node_test_1.describe)('Subprogram search priority', () => {
        (0, node_test_1.it)('Priority 1: should find subprogram ending with M30 or M99', () => {
            const docLines = [
                '%',
                'O0001 (MAIN PROGRAM)',
                'G65P8888',
                'M30',
                '',
                'O8888',
                'M86(JIG.COOLANT.BLOW)',
                'G28G91Z0',
                'G28G91X0Y0',
                '',
                'M11',
                'G28G90B0M10',
                'M30',
                '%'
            ];
            const result = (0, macroFoldingUtils_1.findSubprogramInTextLines)(docLines, '8888');
            strict_1.default.ok(result);
            strict_1.default.equal(result.sourceType, 'same-file');
            strict_1.default.equal(result.programNumber, '8888');
            strict_1.default.equal(result.lines[0], 'O8888');
            strict_1.default.equal(result.lines[result.lines.length - 1], 'M30');
            strict_1.default.equal(result.lines.length, 8);
        });
        (0, node_test_1.it)('Priority 1: should find subprogram in same document text lines', () => {
            const docLines = [
                '%',
                'O0001 (MAIN PROGRAM)',
                'G90 G00 X0 Y0',
                'G65 P1000 A10. B20.',
                'M30',
                '',
                'O1000 (SUBPROGRAM 1000)',
                '#100 = #1 + #2',
                'G01 X#100 F200',
                'M99',
                '%'
            ];
            const result = (0, macroFoldingUtils_1.findSubprogramInTextLines)(docLines, '1000');
            strict_1.default.ok(result);
            strict_1.default.equal(result.sourceType, 'same-file');
            strict_1.default.equal(result.programNumber, '1000');
            strict_1.default.equal(result.lines.length, 4);
            strict_1.default.equal(result.lines[0], 'O1000 (SUBPROGRAM 1000)');
            strict_1.default.equal(result.lines[3], 'M99');
        });
        (0, node_test_1.it)('Priority 2: should find subprogram in same directory when not in same file', () => {
            const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-test-'));
            const mainFile = path.join(tmpDir, 'main.nc');
            const subFile = path.join(tmpDir, 'O2000.nc');
            fs.writeFileSync(mainFile, '%\nO0001\nG65 P2000\nM30\n%\n');
            fs.writeFileSync(subFile, 'O2000 (SUB IN FILE)\n#1=100\nM99\n');
            const mainLines = fs.readFileSync(mainFile, 'utf-8').split(/\r?\n/);
            // ① 同ファイルにはない
            const inDoc = (0, macroFoldingUtils_1.findSubprogramInTextLines)(mainLines, '2000');
            strict_1.default.equal(inDoc, undefined);
            // ② 同階層ファイルから見つかる
            const inDir = (0, macroFoldingUtils_1.findSubprogramInDirectoryCore)(mainFile, '2000');
            strict_1.default.ok(inDir);
            strict_1.default.equal(inDir.sourceType, 'same-directory');
            strict_1.default.equal(inDir.programNumber, '2000');
            strict_1.default.equal(inDir.lines.length, 3);
            strict_1.default.equal(inDir.lines[0], 'O2000 (SUB IN FILE)');
            strict_1.default.equal(inDir.lines[2], 'M99');
            // 総合探索で優先順位を確認
            const result = (0, macroFoldingUtils_1.findSubprogramCore)(mainLines, mainFile, '2000');
            strict_1.default.ok(result);
            strict_1.default.equal(result.sourceType, 'same-directory');
            fs.rmSync(tmpDir, { recursive: true, force: true });
        });
        (0, node_test_1.it)('Priority check: same-file takes precedence over same-directory', () => {
            const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-test-prio-'));
            const mainFile = path.join(tmpDir, 'main.nc');
            const subFile = path.join(tmpDir, 'O3000.nc');
            const mainContent = [
                'O0001',
                'G65 P3000',
                'M30',
                'O3000 (INSIDE MAIN FILE)',
                '#1 = 999',
                'M99'
            ].join('\n');
            fs.writeFileSync(mainFile, mainContent);
            fs.writeFileSync(subFile, 'O3000 (IN EXTERNAL FILE)\n#1=111\nM99\n');
            const mainLines = mainContent.split(/\r?\n/);
            const result = (0, macroFoldingUtils_1.findSubprogramCore)(mainLines, mainFile, '3000');
            strict_1.default.ok(result);
            // 優先順位①の同一ファイルが選ばれること
            strict_1.default.equal(result.sourceType, 'same-file');
            strict_1.default.equal(result.lines[0], 'O3000 (INSIDE MAIN FILE)');
            fs.rmSync(tmpDir, { recursive: true, force: true });
        });
        (0, node_test_1.it)('Priority 2: should find subprogram without O prefix filename (e.g. 4000.nc) or inside other NC files', () => {
            const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-test-subscan-'));
            const mainFile = path.join(tmpDir, 'main.nc');
            const subBundle = path.join(tmpDir, 'subprograms.all');
            const mainContent = 'O0001\nG66 P4000 Z-10.\nX10. Y20.\nG67\nM30';
            const bundleContent = [
                'O4000 (MACRO FOR DRILL)',
                '#100 = 10',
                'G01 Z#100 F100',
                'M99'
            ].join('\n');
            fs.writeFileSync(mainFile, mainContent);
            fs.writeFileSync(subBundle, bundleContent);
            const mainLines = mainContent.split(/\r?\n/);
            const result = (0, macroFoldingUtils_1.findSubprogramCore)(mainLines, mainFile, '4000');
            strict_1.default.ok(result);
            strict_1.default.equal(result.sourceType, 'same-directory');
            strict_1.default.equal(result.lines[0], 'O4000 (MACRO FOR DRILL)');
            fs.rmSync(tmpDir, { recursive: true, force: true });
        });
        (0, node_test_1.it)('Not-found check: should return empty lines when subprogram is not found', () => {
            const mainLines = ['O0001', 'G65 P111', 'M30'];
            const result = (0, macroFoldingUtils_1.findSubprogramCore)(mainLines, undefined, '111');
            strict_1.default.ok(result);
            strict_1.default.equal(result.sourceType, 'not-found');
            strict_1.default.equal(result.sourceDescription, '未検出');
            strict_1.default.equal(result.lines.length, 0);
        });
    });
});
