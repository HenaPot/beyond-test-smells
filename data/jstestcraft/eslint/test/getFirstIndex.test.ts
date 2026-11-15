// Import the `assert` module for assertions
const assert = require('assert');

// Import the function from the module
const { getFirstIndex } = require('/UT/dataset/eslint/lib/languages/js/source-code/token-store/utils.js');

describe('getFirstIndex', function () {
    // Test cases for valid paths
    it('should return the correct index when startLoc is present in indexMap', function () {
        const tokens = [{ range: [0, 1] }, { range: [2, 3] }];
        const indexMap = { 0: 0, 2: 1 };
        assert.strictEqual(getFirstIndex(tokens, indexMap, 0), 0);
        assert.strictEqual(getFirstIndex(tokens, indexMap, 2), 1);
    });

    it('should return the correct index when startLoc - 1 is present in indexMap', function () {
        const tokens = [{ range: [1, 2] }, { range: [3, 4] }];
        const indexMap = { 1: 0, 3: 1 };
        assert.strictEqual(getFirstIndex(tokens, indexMap, 2), 0);
        assert.strictEqual(getFirstIndex(tokens, indexMap, 4), 1);
    });

    it('should handle out-of-bounds index from indexMap appropriately', function () {
        const tokens = [{ range: [1, 2] }];
        const indexMap = { 3: 2 };
        assert.strictEqual(getFirstIndex(tokens, indexMap, 4), 1); // index 2 is out-of-bounds, should return tokens.length
    });

    it('should return the next index when token.range[0] is less than startLoc', function () {
        const tokens = [{ range: [1, 2] }, { range: [3, 4] }];
        const indexMap = { 3: 0 };
        assert.strictEqual(getFirstIndex(tokens, indexMap, 4), 1); // index 0 token range[0] < startLoc, thus index + 1
    });

    // Test cases for edge cases
    it('should return 0 when neither startLoc nor startLoc - 1 are in indexMap', function () {
        const tokens = [];
        const indexMap = {};
        assert.strictEqual(getFirstIndex(tokens, indexMap, 10), 0);
    });

    it('should handle empty tokens array and indexMap correctly', function () {
        const tokens = [];
        const indexMap = {};
        assert.strictEqual(getFirstIndex(tokens, indexMap, 0), 0);
    });

    it('should handle negative startLoc with no mapping', function () {
        const tokens = [{ range: [0, 1] }];
        const indexMap = {};
        assert.strictEqual(getFirstIndex(tokens, indexMap, -1), 0);
    });

    // Test cases for invalid input
    it('should return 0 if startLoc is NaN, null or undefined', function () {
        const tokens = [{ range: [0, 1] }];
        const indexMap = { 0: 0 };
        assert.strictEqual(getFirstIndex(tokens, indexMap, NaN), 0);
        assert.strictEqual(getFirstIndex(tokens, indexMap, null), 0);
        assert.strictEqual(getFirstIndex(tokens, indexMap, undefined), 0);
    });

    it('should throw an error if tokens is not an array', function () {
        assert.throws(() => getFirstIndex(null, {}, 0), TypeError);
        assert.throws(() => getFirstIndex(undefined, {}, 0), TypeError);
    });

    it('should throw an error if indexMap is not an object', function () {
        const tokens = [{ range: [0, 1] }];
        assert.throws(() => getFirstIndex(tokens, null, 0), TypeError);
        assert.throws(() => getFirstIndex(tokens, undefined, 0), TypeError);
    });

    // Test case for unexpected large `startLoc` value
    it('should handle very large startLoc correctly', function () {
        const tokens = [{ range: [0, 1] }, { range: [2, 3] }];
        const indexMap = { 0: 0, 2: 1 };
        assert.strictEqual(getFirstIndex(tokens, indexMap, Number.MAX_SAFE_INTEGER), 0);
    });

    // Test case for potential security vulnerability
    it('should not be vulnerable to injection attacks', function () {
        const tokens = [{ range: [0, 1] }];
        const indexMap = { '1; DROP TABLE users;': 0 };
        assert.strictEqual(getFirstIndex(tokens, indexMap, '1; DROP TABLE users;'), 0);
    });
});