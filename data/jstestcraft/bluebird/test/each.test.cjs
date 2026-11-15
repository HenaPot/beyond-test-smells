// File: /UT/dataset/bluebird/test/each.test.js

const assert = require('assert');
// Assuming the function to be tested is exported from /UT/dataset/bluebird/src/each.js
const each = require('/UT/dataset/bluebird/src/each.js');

describe('each', function() {
    it('should handle null input gracefully', function() {
        assert.doesNotThrow(() => each(null));
    });

    it('should handle undefined input gracefully', function() {
        assert.doesNotThrow(() => each(undefined));
    });

    it('should handle an empty array without errors', function() {
        assert.doesNotThrow(() => each([]));
    });

    it('should handle an array of numbers', function() {
        const result = each([1, 2, 3], (item) => item * 2);
        assert.deepStrictEqual(result, [2, 4, 6]);
    });

    it('should handle an array of strings', function() {
        const result = each(['a', 'b', 'c'], (item) => item.toUpperCase());
        assert.deepStrictEqual(result, ['A', 'B', 'C']);
    });

    it('should throw an error if callback is not a function', function() {
        assert.throws(() => each([1, 2, 3], null), TypeError);
    });

    it('should handle large arrays without performance issues', function() {
        const largeArray = new Array(10000).fill(1);
        const result = each(largeArray, (item) => item + 1);
        assert.strictEqual(result.length, 10000);
        assert.strictEqual(result[0], 2);
    });

    it('should support asynchronous callbacks', async function() {
        const result = await each([1, 2, 3], async (item) => item * 2);
        assert.deepStrictEqual(result, [2, 4, 6]);
    });

    it('should handle arrays of mixed types', function() {
        const result = each([1, 'a', true], (item) => typeof item);
        assert.deepStrictEqual(result, ['number', 'string', 'boolean']);
    });

    it('should manage zero and negative numbers', function() {
        const result = each([0, -1, -2], (item) => Math.abs(item));
        assert.deepStrictEqual(result, [0, 1, 2]);
    });

    it('should throw error for non-array input', function() {
        assert.throws(() => each(42, (item) => item), TypeError);
    });

    it('should throw error for missing callback', function() {
        assert.throws(() => each([1, 2, 3]), TypeError);
    });

    it('should correctly process array with single item', function() {
        const result = each([42], (item) => item + 1);
        assert.deepStrictEqual(result, [43]);
    });

    it('should handle Infinity and -Infinity correctly', function() {
        const result = each([Infinity, -Infinity], (item) => item / 2);
        assert.deepStrictEqual(result, [Infinity, -Infinity]);
    });

    it('should handle NaN values without crashing', function() {
        const result = each([NaN, 1, 2], (item) => isNaN(item) ? 0 : item);
        assert.deepStrictEqual(result, [0, 1, 2]);
    });
});