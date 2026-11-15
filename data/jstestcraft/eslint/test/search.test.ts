const assert = require('assert');
const { search } = require('/UT/dataset/eslint/lib/languages/js/source-code/token-store/utils.js');

describe('Token Store Utils - search function', function () {
    describe('Base Functionality', function () {
        it('should return the index of the first token with a start location greater than or equal to the given location', function () {
            const tokens = [
                { range: [0, 10] },
                { range: [11, 20] },
                { range: [21, 30] },
            ];
            assert.strictEqual(search(tokens, 0), 0);
            assert.strictEqual(search(tokens, 10), 1);
            assert.strictEqual(search(tokens, 15), 2);
            assert.strictEqual(search(tokens, 21), 2);
            assert.strictEqual(search(tokens, 30), 3);
        });
    });

    describe('Edge Cases', function () {
        it('should handle empty tokens array', function () {
            assert.strictEqual(search([], 5), 0);
        });

        it('should return tokens.length for a location beyond the last token', function () {
            const tokens = [
                { range: [0, 10] },
                { range: [21, 30] },
            ];
            assert.strictEqual(search(tokens, 50), 2);
        });

        it('should handle single token array', function () {
            const tokens = [{ range: [0, 10] }];
            assert.strictEqual(search(tokens, 5), 0);
            assert.strictEqual(search(tokens, 15), 1);
        });
    });

    describe('Input Validation', function () {
        it('should handle null or undefined tokens gracefully', function () {
            assert.throws(() => search(null, 5), TypeError);
            assert.throws(() => search(undefined, 5), TypeError);
        });

        it('should handle null or undefined location gracefully', function () {
            const tokens = [{ range: [0, 10] }];
            assert.strictEqual(search(tokens, null), 0);
            assert.strictEqual(search(tokens, undefined), 0);
        });

        it('should handle tokens with invalid range', function () {
            const tokens = [
                { range: [0, 10] },
                { range: [null, 20] },
                { range: [21, NaN] },
            ];
            assert.throws(() => search(tokens, 5), TypeError);
        });

        it('should handle non-integer location values', function () {
            const tokens = [
                { range: [0, 10] },
                { range: [11, 20] },
            ];
            assert.strictEqual(search(tokens, '5'), 0);
            assert.strictEqual(search(tokens, NaN), 0);
            assert.strictEqual(search(tokens, Infinity), 2);
        });

        it('should handle tokens with negative and zero ranges', function () {
            const tokens = [
                { range: [-10, 0] },
                { range: [0, 10] },
                { range: [11, 20] },
            ];
            assert.strictEqual(search(tokens, -5), 0);
            assert.strictEqual(search(tokens, 0), 1);
        });
    });
});