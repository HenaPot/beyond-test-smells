const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.prototype.getLines', function() {
    it('should return the lines array when called', function() {
        // Create a mock SourceCode instance with test lines
        const testLines = ['line1', 'line2', 'line3'];
        const sourceCode = new eslint.SourceCode({
            text: testLines.join('\n'),
            ast: {}
        });

        // Call getLines and verify it returns the expected array
        const result = sourceCode.getLines();
        assert.deepStrictEqual(result, testLines);
    });

    it('should return an empty array when SourceCode has no text', function() {
        // Create a SourceCode instance with empty text
        const sourceCode = new eslint.SourceCode({
            text: '',
            ast: {}
        });

        // Call getLines and verify it returns an empty array
        const result = sourceCode.getLines();
        assert.deepStrictEqual(result, []);
    });

    it('should return an array with one element for single-line text', function() {
        const singleLineText = 'single line of code';
        const sourceCode = new eslint.SourceCode({
            text: singleLineText,
            ast: {}
        });

        // Call getLines and verify it returns a single-element array
        const result = sourceCode.getLines();
        assert.deepStrictEqual(result, [singleLineText]);
    });
});
