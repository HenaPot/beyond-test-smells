const assert = require('assert');
const eslint = require('eslint');

describe('getIndexFromLoc', function() {
    let sourceCode;

    beforeEach(function() {
        // Create a simple SourceCode instance with 3 lines
        const text = 'foo\nbar\nbaz';
        sourceCode = new eslint.SourceCode(text, {
            text,
            ast: {},
            parserServices: {},
            scopeManager: null,
            visitorKeys: {}
        });
    });

    it('should throw TypeError for invalid loc argument', function() {
        assert.throws(
            () => sourceCode.getIndexFromLoc(null),
            TypeError,
            'Expected `loc` to be an object with numeric `line` and `column` properties.'
        );

        assert.throws(
            () => sourceCode.getIndexFromLoc({}),
            TypeError,
            'Expected `loc` to be an object with numeric `line` and `column` properties.'
        );

        assert.throws(
            () => sourceCode.getIndexFromLoc({ line: '1', column: '0' }),
            TypeError,
            'Expected `loc` to be an object with numeric `line` and `column` properties.'
        );
    });

    it('should throw RangeError for line number <= 0', function() {
        assert.throws(
            () => sourceCode.getIndexFromLoc({ line: 0, column: 0 }),
            RangeError,
            'Line number out of range (line 0 requested). Line numbers should be 1-based.'
        );

        assert.throws(
            () => sourceCode.getIndexFromLoc({ line: -1, column: 0 }),
            RangeError,
            'Line number out of range (line -1 requested). Line numbers should be 1-based.'
        );
    });

    it('should throw RangeError for line number > total lines', function() {
        assert.throws(
            () => sourceCode.getIndexFromLoc({ line: 4, column: 0 }),
            RangeError,
            'Line number out of range (line 4 requested, but only 3 lines present).'
        );
    });

    it('should throw RangeError for negative column number', function() {
        assert.throws(
            () => sourceCode.getIndexFromLoc({ line: 1, column: -1 }),
            RangeError,
            'Invalid column number (column -1 requested).'
        );
    });

    it('should throw RangeError for column number beyond line length', function() {
        assert.throws(
            () => sourceCode.getIndexFromLoc({ line: 1, column: 4 }),
            RangeError,
            'Column number out of range (column 4 requested, but the length of line 1 is 3).'
        );

        assert.throws(
            () => sourceCode.getIndexFromLoc({ line: 2, column: 4 }),
            RangeError,
            'Column number out of range (column 4 requested, but the length of line 2 is 3).'
        );
    });

    it('should return correct index for valid locations', function() {
        // First line
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 1, column: 0 }), 0);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 1, column: 1 }), 1);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 1, column: 2 }), 2);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 1, column: 3 }), 3);

        // Second line (starts at index 4 because of '\n')
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 2, column: 0 }), 4);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 2, column: 1 }), 5);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 2, column: 2 }), 6);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 2, column: 3 }), 7);

        // Third line (starts at index 8 because of '\n')
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 3, column: 0 }), 8);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 3, column: 1 }), 9);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 3, column: 2 }), 10);
        assert.strictEqual(sourceCode.getIndexFromLoc({ line: 3, column: 3 }), 11);
    });

    it('should handle end of file position correctly', function() {
        const text = 'foo\nbar\nbaz\n';
        const sourceCodeWithTrailingNewline = new eslint.SourceCode(text, {
            text,
            ast: {},
            parserServices: {},
            scopeManager: null,
            visitorKeys: {}
        });

        assert.strictEqual(
            sourceCodeWithTrailingNewline.getIndexFromLoc({ line: 4, column: 0 }),
            text.length
        );
    });
});
