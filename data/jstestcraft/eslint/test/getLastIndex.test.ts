const assert = require('assert');
const path = require('path');

// Assuming the module is CommonJS for this specific example
const { getLastIndex } = require('/UT/dataset/eslint/lib/languages/js/source-code/token-store/utils');

describe('getLastIndex', function () {
    it('should return the mapped index minus one if endLoc is in indexMap', function () {
        const tokens = [{ range: [0, 1] }, { range: [1, 2] }];
        const indexMap = { 2: 1 };
        const endLoc = 2;

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, 0);
    });

    it('should return the mapped index if endLoc - 1 is in indexMap and token range is less than endLoc', function () {
        const tokens = [{ range: [0, 1] }, { range: [1, 2] }];
        const indexMap = { 1: 1 };
        const endLoc = 2;

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, 1);
    });

    it('should return the mapped index minus one if token range is greater than endLoc', function () {
        const tokens = [{ range: [0, 1] }, { range: [1, 3] }];
        const indexMap = { 1: 1 };
        const endLoc = 2;

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, 0);
    });

    it('should return tokens.length - 1 if indexMap[endLoc - 1] points to undefined token', function () {
        const tokens = [{ range: [0, 1] }];
        const indexMap = { 0: 1 };
        const endLoc = 1;

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, 0);
    });

    it('should return tokens.length - 1 if endLoc is not in indexMap and endLoc - 1 is not in indexMap', function () {
        const tokens = [{ range: [0, 1] }, { range: [1, 2] }];
        const indexMap = {};
        const endLoc = 3;

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, 1);
    });

    // Edge cases
    it('should handle empty tokens array', function () {
        const tokens = [];
        const indexMap = {};
        const endLoc = 0;

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, -1);
    });

    it('should handle null, undefined, and NaN as endLoc', function () {
        const tokens = [{ range: [0, 1] }];
        const indexMap = { 0: 0 };

        [null, undefined, NaN].forEach(invalidEndLoc => {
            const result = getLastIndex(tokens, indexMap, invalidEndLoc);
            assert.strictEqual(result, 0);
        });
    });

    it('should handle large endLoc values', function () {
        const tokens = [{ range: [0, 1] }, { range: [1, 2] }];
        const indexMap = { 1: 1, 2: 2 };
        const endLoc = Math.pow(2, 53); // Large number test

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, 1);
    });

    it('should handle negative endLoc values', function () {
        const tokens = [{ range: [0, 1] }, { range: [1, 2] }];
        const indexMap = { -1: 0 };
        const endLoc = -1;

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, 0);
    });

    it('should handle incorrect data types for endLoc', function () {
        const tokens = [{ range: [0, 1] }, { range: [1, 2] }];
        const indexMap = { 'string': 0 };
        const endLoc = 'string';

        const result = getLastIndex(tokens, indexMap, endLoc);
        assert.strictEqual(result, -1);
    });
});