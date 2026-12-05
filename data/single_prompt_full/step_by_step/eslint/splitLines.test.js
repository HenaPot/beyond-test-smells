const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.splitLines', function() {
    it('should split Unix-style line breaks', function() {
        const text = 'line1\nline2\nline3';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3']);
    });

    it('should split Windows-style line breaks', function() {
        const text = 'line1\r\nline2\r\nline3';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3']);
    });

    it('should split old Mac-style line breaks', function() {
        const text = 'line1\rline2\rline3';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3']);
    });

    it('should handle mixed line breaks', function() {
        const text = 'line1\nline2\r\nline3\rline4';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3', 'line4']);
    });

    it('should handle empty string', function() {
        const text = '';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['']);
    });

    it('should handle string with no line breaks', function() {
        const text = 'single line';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['single line']);
    });

    it('should preserve empty lines', function() {
        const text = 'line1\n\nline3\n\n\n';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['line1', '', 'line3', '', '', '']);
    });

    it('should handle string ending with line break', function() {
        const text = 'line1\nline2\n';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', '']);
    });

    it('should handle consecutive line breaks', function() {
        const text = 'line1\n\r\n\rline2';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['line1', '', '', 'line2']);
    });

    it('should handle only line breaks', function() {
        const text = '\n\r\n\r';
        const result = eslint.SourceCode.prototype.splitLines(text);
        assert.deepStrictEqual(result, ['', '', '', '']);
    });
});
