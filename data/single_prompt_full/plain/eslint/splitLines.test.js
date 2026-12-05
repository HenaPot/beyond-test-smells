const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.splitLines', function() {
    it('should split text with LF line endings', function() {
        const text = 'line1\nline2\nline3';
        const result = eslint.SourceCode.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3']);
    });

    it('should split text with CRLF line endings', function() {
        const text = 'line1\r\nline2\r\nline3';
        const result = eslint.SourceCode.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3']);
    });

    it('should split text with CR line endings', function() {
        const text = 'line1\rline2\rline3';
        const result = eslint.SourceCode.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3']);
    });

    it('should split text with mixed line endings', function() {
        const text = 'line1\nline2\rline3\r\nline4';
        const result = eslint.SourceCode.splitLines(text);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3', 'line4']);
    });

    it('should handle empty string', function() {
        const text = '';
        const result = eslint.SourceCode.splitLines(text);
        assert.deepStrictEqual(result, ['']);
    });

    it('should handle text without line breaks', function() {
        const text = 'single line';
        const result = eslint.SourceCode.splitLines(text);
        assert.deepStrictEqual(result, ['single line']);
    });

    it('should preserve empty lines', function() {
        const text = 'line1\n\nline3\n\n\nline6';
        const result = eslint.SourceCode.splitLines(text);
        assert.deepStrictEqual(result, ['line1', '', 'line3', '', '', 'line6']);
    });

    it('should handle text with only line breaks', function() {
        const text = '\n\r\n\r';
        const result = eslint.SourceCode.splitLines(text);
        assert.deepStrictEqual(result, ['', '', '', '']);
    });
});
