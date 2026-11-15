const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { filledRange } = require('/UT/dataset/bluebird/src/util.js');

describe('filledRange', function() {
    it('should return an array of the correct length', function() {
        const result = filledRange(5, 'prefix-', '-suffix');
        assert.strictEqual(result.length, 5);
    });

    it('should generate array with appropriate string format', function() {
        const result = filledRange(3, 'item-', '-end');
        assert.deepStrictEqual(result, ['item-0-end', 'item-1-end', 'item-2-end']);
    });

    it('should handle zero count correctly', function() {
        const result = filledRange(0, 'prefix-', '-suffix');
        assert.deepStrictEqual(result, []);
    });

    it('should handle negative count by returning an empty array', function() {
        const result = filledRange(-3, 'prefix-', '-suffix');
        assert.deepStrictEqual(result, []);
    });

    it('should handle non-numeric count as zero', function() {
        const result = filledRange('non-numeric', 'prefix-', '-suffix');
        assert.deepStrictEqual(result, []);
    });

    it('should handle large count without errors', function() {
        const largeCount = 100000;
        const result = filledRange(largeCount, 'prefix-', '-suffix');
        assert.strictEqual(result.length, largeCount);
        assert.strictEqual(result[0], 'prefix-0-suffix');
        assert.strictEqual(result[largeCount - 1], `prefix-${largeCount - 1}-suffix`);
    });

    it('should handle non-string prefix and suffix correctly', function() {
        const result = filledRange(3, 123, 456);
        assert.deepStrictEqual(result, ['1230456', '1231456', '1232456']);
    });

    it('should work correctly with empty string as prefix and suffix', function() {
        const result = filledRange(3, '', '');
        assert.deepStrictEqual(result, ['0', '1', '2']);
    });

    it('should handle undefined prefix and suffix', function() {
        const result = filledRange(3, undefined, undefined);
        assert.deepStrictEqual(result, ['undefined0undefined', 'undefined1undefined', 'undefined2undefined']);
    });

    it('should handle null prefix and suffix as strings', function() {
        const result = filledRange(3, null, null);
        assert.deepStrictEqual(result, ['null0null', 'null1null', 'null2null']);
    });

    it('should handle Infinity and -Infinity count as zero', function() {
        const resultPositiveInfinity = filledRange(Infinity, 'prefix-', '-suffix');
        const resultNegativeInfinity = filledRange(-Infinity, 'prefix-', '-suffix');
        assert.deepStrictEqual(resultPositiveInfinity, []);
        assert.deepStrictEqual(resultNegativeInfinity, []);
    });

    it('should handle NaN count as zero', function() {
        const result = filledRange(NaN, 'prefix-', '-suffix');
        assert.deepStrictEqual(result, []);
    });
});