const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.getIndexFromLoc', () => {
    let sourceCode;

    before(() => {
        // Create SourceCode instance with test content
        const text = 'a\nbc\ndef\n';
        const ast = {
            type: 'Program',
            body: [],
            range: [0, text.length],
            loc: {
                start: { line: 1, column: 0 },
                end: { line: 4, column: 0 }
            }
        };

        sourceCode = new SourceCode(text, ast);
    });

    describe('input validation', () => {
        it('should throw TypeError for null input', () => {
            assert.throws(
                () => sourceCode.getIndexFromLoc(null),
                TypeError,
                'Expected `loc` to be an object'
            );
        });

        it('should throw TypeError for non-object input', () => {
            assert.throws(
                () => sourceCode.getIndexFromLoc('string'),
                TypeError,
                'Expected `loc` to be an object'
            );
        });

        it('should throw TypeError for missing line property', () => {
            assert.throws(
                () => sourceCode.getIndexFromLoc({ column: 1 }),
                TypeError,
                'numeric `line` and `column` properties'
            );
        });

        it('should throw TypeError for non-numeric line', () => {
            assert.throws(
                () => sourceCode.getIndexFromLoc({ line: '1', column: 0 }),
                TypeError,
                'numeric `line` and `column` properties'
            );
        });
    });

    describe('line number validation', () => {
        it('should throw RangeError for line <= 0', () => {
            assert.throws(
                () => sourceCode.getIndexFromLoc({ line: 0, column: 0 }),
                RangeError,
                'Line number out of range'
            );
        });

        it('should throw RangeError for line beyond file length', () => {
            assert.throws(
                () => sourceCode.getIndexFromLoc({ line: 5, column: 0 }),
                RangeError,
                'but only 3 lines present'
            );
        });
    });

    describe('column number validation', () => {
        it('should throw RangeError for column < 0', () => {
            assert.throws(
                () => sourceCode.getIndexFromLoc({ line: 1, column: -1 }),
                RangeError,
                'Invalid column number'
            );
        });

        it('should throw RangeError for column beyond line length', () => {
            assert.throws(
                () => sourceCode.getIndexFromLoc({ line: 2, column: 3 }),
                RangeError,
                'Column number out of range'
            );
        });
    });

    describe('valid positions', () => {
        it('should return 0 for (1,0)', () => {
            assert.strictEqual(sourceCode.getIndexFromLoc({ line: 1, column: 0 }), 0);
        });

        it('should return correct index for middle of line', () => {
            assert.strictEqual(sourceCode.getIndexFromLoc({ line: 2, column: 1 }), 3); // 'a\nb[c]\ndef'
        });

        it('should return correct index for last line', () => {
            assert.strictEqual(sourceCode.getIndexFromLoc({ line: 3, column: 2 }), 7); // 'a\nbc\nde[f]'
        });

        it('should handle column 0 correctly', () => {
            assert.strictEqual(sourceCode.getIndexFromLoc({ line: 3, column: 0 }), 5); // 'a\nbc\n[def]'
        });

        it('should handle position after file end (special case)', () => {
            assert.strictEqual(sourceCode.getIndexFromLoc({ line: 4, column: 0 }), 8); // 'a\nbc\ndef\n[]'
        });
    });
});
