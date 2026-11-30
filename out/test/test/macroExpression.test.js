"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const strict_1 = __importDefault(require("node:assert/strict"));
const macroExpression_1 = require("../src/features/shared/macroExpression");
(0, node_test_1.describe)('macroExpression', () => {
    (0, node_test_1.describe)('evaluateMacroExpression', () => {
        (0, node_test_1.it)('should evaluate basic arithmetic with precedence', () => {
            const vars = new Map();
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('2+3*4', vars), 14);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('[2+3]*4', vars), 20);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('10-4/2', vars), 8);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('-5+3', vars), -2);
        });
        (0, node_test_1.it)('should evaluate variables correctly', () => {
            const vars = new Map([
                [100, 10.5],
                [101, 2.0]
            ]);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('#100+#101', vars), 12.5);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('#100*#101', vars), 21.0);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('#999', vars), undefined);
        });
        (0, node_test_1.it)('should evaluate standard math functions', () => {
            const vars = new Map();
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('SQRT[16]', vars), 4);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('ABS[-25.5]', vars), 25.5);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('ROUND[4.5]', vars), 5);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('FIX[4.9]', vars), 4);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('FUP[4.1]', vars), 5);
            strict_1.default.ok(Math.abs(((0, macroExpression_1.evaluateMacroExpression)('SIN[30]', vars) ?? 0) - 0.5) < 1e-6);
            strict_1.default.ok(Math.abs(((0, macroExpression_1.evaluateMacroExpression)('COS[60]', vars) ?? 0) - 0.5) < 1e-6);
            strict_1.default.ok(Math.abs(((0, macroExpression_1.evaluateMacroExpression)('TAN[45]', vars) ?? 0) - 1.0) < 1e-6);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('ATAN[1]/[1]', vars), 45);
        });
        (0, node_test_1.it)('should evaluate BCD / BIN functions', () => {
            const vars = new Map();
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('BCD[25]', vars), 0x25);
            strict_1.default.equal((0, macroExpression_1.evaluateMacroExpression)('BIN[37]', vars), 25); // 0x25 = 37 in decimal -> 25
        });
    });
    (0, node_test_1.describe)('resolveMacroValue', () => {
        (0, node_test_1.it)('should resolve evaluable expression to string', () => {
            const vars = new Map([[500, 120]]);
            strict_1.default.equal((0, macroExpression_1.resolveMacroValue)('#500+30', vars), '150');
        });
        (0, node_test_1.it)('should return original string when unresolvable', () => {
            const vars = new Map();
            strict_1.default.equal((0, macroExpression_1.resolveMacroValue)('#999', vars), '#999');
        });
    });
    (0, node_test_1.describe)('stripNcComments', () => {
        (0, node_test_1.it)('should remove parentheses comments and semicolon comments', () => {
            strict_1.default.equal((0, macroExpression_1.stripNcComments)('G00 X10. (THIS IS COMMENT) Y20.'), 'G00 X10.  Y20.');
            strict_1.default.equal((0, macroExpression_1.stripNcComments)('G01 Z-5. F200 ; SEMICOLON COMMENT'), 'G01 Z-5. F200 ');
            strict_1.default.equal((0, macroExpression_1.stripNcComments)('(ALL COMMENT)'), '');
        });
    });
    (0, node_test_1.describe)('isMacroCallLine', () => {
        (0, node_test_1.it)('should identify G65 calls correctly', () => {
            strict_1.default.equal((0, macroExpression_1.isMacroCallLine)('G65 P9000 X0 Y0'), true);
            strict_1.default.equal((0, macroExpression_1.isMacroCallLine)('G00 G65 P8888'), true);
            strict_1.default.equal((0, macroExpression_1.isMacroCallLine)('G01 X65.0 Y10.0'), false);
            strict_1.default.equal((0, macroExpression_1.isMacroCallLine)('G00 X10. (G65 COMMENT)'), false);
        });
    });
    (0, node_test_1.describe)('updateMacroVariablesFromLine', () => {
        (0, node_test_1.it)('should evaluate and store assignments in the variables map', () => {
            const vars = new Map();
            (0, macroExpression_1.updateMacroVariablesFromLine)('#100 = 50.0', vars);
            strict_1.default.equal(vars.get(100), 50.0);
            (0, macroExpression_1.updateMacroVariablesFromLine)('#101 = #100 * 2 + 5', vars);
            strict_1.default.equal(vars.get(101), 105.0);
        });
    });
    (0, node_test_1.describe)('extractNcWords', () => {
        (0, node_test_1.it)('should extract NC words with bracket expressions and values', () => {
            const words = (0, macroExpression_1.extractNcWords)('G90 G10 L2 P1 X[-45.0+10] Y-210.3 Z-596.5');
            const letters = words.map(w => w.letter);
            strict_1.default.deepEqual(letters, ['G', 'G', 'L', 'P', 'X', 'Y', 'Z']);
            const xWord = words.find(w => w.letter === 'X');
            strict_1.default.equal(xWord?.value, '[-45.0+10]');
            const yWord = words.find(w => w.letter === 'Y');
            strict_1.default.equal(yWord?.value, '-210.3');
        });
    });
});
