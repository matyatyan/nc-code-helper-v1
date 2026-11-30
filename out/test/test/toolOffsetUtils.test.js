"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const strict_1 = __importDefault(require("node:assert/strict"));
const toolOffsetUtils_1 = require("../src/features/shared/toolOffsetUtils");
(0, node_test_1.describe)('toolOffsetUtils', () => {
    (0, node_test_1.describe)('hasToolOffsetMismatch', () => {
        (0, node_test_1.it)('should return false when tool number matches offset number (H prefix)', () => {
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T1', 'H1', 'H'), false);
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T10', 'H10', 'H'), false);
        });
        (0, node_test_1.it)('should return true when tool number differs from offset number (H prefix)', () => {
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T1', 'H2', 'H'), true);
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T10', 'H5', 'H'), true);
        });
        (0, node_test_1.it)('should return false when tool number matches offset number (D prefix)', () => {
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T3', 'D3', 'D'), false);
        });
        (0, node_test_1.it)('should return true when tool number differs from offset number (D prefix)', () => {
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T3', 'D4', 'D'), true);
        });
        (0, node_test_1.it)('should return false when inputs are not plain numeric tool references', () => {
            // Macro variable references cannot be compared numerically
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('#100', 'H1', 'H'), false);
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T1', '#101', 'H'), false);
        });
        (0, node_test_1.it)('should return false when inputs are empty or malformed', () => {
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('', 'H1', 'H'), false);
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T', 'H1', 'H'), false);
            strict_1.default.equal((0, toolOffsetUtils_1.hasToolOffsetMismatch)('T1', '', 'H'), false);
        });
    });
});
