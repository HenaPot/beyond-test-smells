const assert = require('assert');
const { pretty } = require('/UT/dataset/jszip/lib/utils.js');

describe('utils.js', function() {
    describe('pretty()', function() {
        
        it('should convert a string to its hexadecimal representation', function() {
            const input = 'abc';
            const expectedOutput = '\\x61\\x62\\x63'; // 'a' -> 61, 'b' -> 62, 'c' -> 63
            assert.strictEqual(pretty(input), expectedOutput);
        });

        it('should handle an empty string', function() {
            const input = '';
            const expectedOutput = '';
            assert.strictEqual(pretty(input), expectedOutput);
        });

        it('should handle null as input', function() {
            const expectedOutput = '';
            assert.strictEqual(pretty(null), expectedOutput);
        });

        it('should handle undefined as input', function() {
            const expectedOutput = '';
            assert.strictEqual(pretty(undefined), expectedOutput);
        });

        it('should handle a string with non-ASCII characters', function() {
            const input = 'ñ';
            const expectedOutput = '\\xF1'; // 'ñ' -> F1
            assert.strictEqual(pretty(input), expectedOutput);
        });

        it('should handle special characters', function() {
            const input = '\n\t';
            const expectedOutput = '\\x0A\\x09'; // '\n' -> 0A, '\t' -> 09
            assert.strictEqual(pretty(input), expectedOutput);
        });

        it('should handle a string with a single ASCII character', function() {
            const input = 'A';
            const expectedOutput = '\\x41'; // 'A' -> 41
            assert.strictEqual(pretty(input), expectedOutput);
        });

        it('should throw an error with non-string input types like object', function() {
            assert.throws(() => {
                pretty({});
            }, TypeError);
        });

        it('should throw an error with non-string input types like number', function() {
            assert.throws(() => {
                pretty(123);
            }, TypeError);
        });

        it('should not modify the input string', function() {
            let input = 'sample';
            pretty(input);
            assert.strictEqual(input, 'sample'); // Ensure input is not altered
        });

        it('should handle large strings efficiently', function() {
            const input = 'a'.repeat(10000);
            const expectedOutput = '\\x61'.repeat(10000);
            assert.strictEqual(pretty(input), expectedOutput); // Testing large input
        });

        // Edge case: handle string with high unicode characters
        it('should handle high unicode characters with multi-byte encoding', function() {
            const input = '𠜎'; // U+2070E
            const expectedOutput = '\\xF0\\xA0\\x9C\\x8E'; // Corresponding UTF-8 bytes
            assert.strictEqual(pretty(input), expectedOutput);
        });

    });
});