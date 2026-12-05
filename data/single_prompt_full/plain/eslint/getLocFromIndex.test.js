const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.getLocFromIndex', () => {
    let sourceCode;

    beforeEach(() => {
        // Create a SourceCode instance with sample text
        const text = 'line 1\nline 2\nline 3';
        const ast = {};
        const parserServices = {};
        const scopeManager = {};
        const visitorKeys = {};

        sourceCode = new SourceCode({
            text,
            ast,
            parserServices,
            scopeManager,
            visitorKeys
        });
    });

    it('should throw TypeError when index is not a number', () => {
        assert.throws(() => {
            sourceCode.getLocFromIndex('not a number');
        }, TypeError);
    });

    it('should throw RangeError when index is negative', () => {
        assert.throws(() => {
            sourceCode.getLocFromIndex(-1);
        }, RangeError);
    });

    it('should throw RangeError when index exceeds text length', () => {
        assert.throws(() => {
            sourceCode.getLocFromIndex(sourceCode.text.length + 1);
        }, RangeError);
    });

    it('should return correct location for index 0', () => {
        const loc = sourceCode.getLocFromIndex(0);
        assert.deepStrictEqual(loc, { line: 1, column: 0 });
    });

    it('should return correct location for index within first line', () => {
        const loc = sourceCode.getLocFromIndex(3);
        assert.deepStrictEqual(loc, { line: 1, column: 3 });
    });

    it('should return correct location for index at line break', () => {
        const loc = sourceCode.getLocFromIndex(6); // \n character
        assert.deepStrictEqual(loc, { line: 1, column: 6 });
    });

    it('should return correct location for index at start of second line', () => {
        const loc = sourceCode.getLocFromIndex(7);
        assert.deepStrictEqual(loc, { line: 2, column: 0 });
    });

    it('should return correct location for index within second line', () => {
        const loc = sourceCode.getLocFromIndex(9);
        assert.deepStrictEqual(loc, { line: 2, column: 2 });
    });

    it('should return correct location for index at end of text', () => {
        const loc = sourceCode.getLocFromIndex(sourceCode.text.length);
        assert.deepStrictEqual(loc, { line: 3, column: 6 });
    });

    it('should handle single line correctly', () => {
        const singleLineSource = new SourceCode({
            text: 'single line',
            ast: {},
            parserServices: {},
            scopeManager: {},
            visitorKeys: {}
        });

        const loc = singleLineSource.getLocFromIndex(5);
        assert.deepStrictEqual(loc, { line: 1, column: 5 });
    });

    it('should handle empty string correctly', () => {
        const emptySource = new SourceCode({
            text: '',
            ast: {},
            parserServices: {},
            scopeManager: {},
            visitorKeys: {}
        });

        const loc = emptySource.getLocFromIndex(0);
        assert.deepStrictEqual(loc, { line: 1, column: 0 });
    });
});
