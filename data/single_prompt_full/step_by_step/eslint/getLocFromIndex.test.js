const assert = require('assert');
const eslint = require('eslint');

describe('SourceCode.prototype.getLocFromIndex', () => {
    // Helper to create a SourceCode instance with given text
    function createSourceCode(text) {
        return new eslint.SourceCode({
            text,
            ast: {},
            parserServices: {},
            scopeManager: null,
            visitorKeys: {}
        });
    }

    describe('Input Validation', () => {
        it('should throw TypeError for non-number input', () => {
            const sourceCode = createSourceCode('foo');
            assert.throws(
                () => sourceCode.getLocFromIndex('not a number'),
                TypeError,
                'Expected `index` to be a number.'
            );
        });

        it('should throw RangeError for negative index', () => {
            const sourceCode = createSourceCode('foo');
            assert.throws(
                () => sourceCode.getLocFromIndex(-1),
                RangeError,
                'Index out of range'
            );
        });

        it('should throw RangeError for index beyond text length', () => {
            const sourceCode = createSourceCode('foo');
            assert.throws(
                () => sourceCode.getLocFromIndex(4),
                RangeError,
                'Index out of range'
            );
        });
    });

    describe('Valid Inputs', () => {
        it('should return correct location for empty file', () => {
            const sourceCode = createSourceCode('');
            assert.deepStrictEqual(sourceCode.getLocFromIndex(0), {
                line: 1,
                column: 0
            });
        });

        it('should return correct location for start of file', () => {
            const sourceCode = createSourceCode('foo\nbar');
            assert.deepStrictEqual(sourceCode.getLocFromIndex(0), {
                line: 1,
                column: 0
            });
        });

        it('should return correct location in middle of line', () => {
            const sourceCode = createSourceCode('foo\nbar');
            assert.deepStrictEqual(sourceCode.getLocFromIndex(2), {
                line: 1,
                column: 2
            });
        });

        it('should return correct location at start of second line', () => {
            const sourceCode = createSourceCode('foo\nbar');
            assert.deepStrictEqual(sourceCode.getLocFromIndex(4), {
                line: 2,
                column: 0
            });
        });

        it('should return correct location at end of file (special case)', () => {
            const sourceCode = createSourceCode('foo\nbar');
            assert.deepStrictEqual(sourceCode.getLocFromIndex(7), {
                line: 2,
                column: 3
            });
        });

        it('should handle position after last character (text.length)', () => {
            const sourceCode = createSourceCode('foo\nbar');
            assert.deepStrictEqual(sourceCode.getLocFromIndex(8), {
                line: 2,
                column: 3
            });
        });

        it('should handle multiple lines with different lengths', () => {
            const sourceCode = createSourceCode('short\nmedium length\nlonger line');
            // Test various positions
            assert.deepStrictEqual(sourceCode.getLocFromIndex(0), { line: 1, column: 0 });
            assert.deepStrictEqual(sourceCode.getLocFromIndex(6), { line: 2, column: 0 });
            assert.deepStrictEqual(sourceCode.getLocFromIndex(13), { line: 2, column: 7 });
            assert.deepStrictEqual(sourceCode.getLocFromIndex(18), { line: 3, column: 0 });
            assert.deepStrictEqual(sourceCode.getLocFromIndex(27), { line: 3, column: 9 });
        });

        it('should handle single line file', () => {
            const sourceCode = createSourceCode('single line');
            assert.deepStrictEqual(sourceCode.getLocFromIndex(5), {
                line: 1,
                column: 5
            });
            assert.deepStrictEqual(sourceCode.getLocFromIndex(11), {
                line: 1,
                column: 11
            });
        });
    });
});
