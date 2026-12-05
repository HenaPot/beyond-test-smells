const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.getLines', () => {
    it('should return the lines array when lines exist', () => {
        const lines = ['line1', 'line2', 'line3'];
        const sourceCode = new SourceCode('text', { lines });
        
        const result = sourceCode.getLines();
        
        assert.strictEqual(result, lines);
        assert.deepStrictEqual(result, ['line1', 'line2', 'line3']);
    });

    it('should return empty array when no lines exist', () => {
        const lines = [];
        const sourceCode = new SourceCode('text', { lines });
        
        const result = sourceCode.getLines();
        
        assert.strictEqual(result, lines);
        assert.deepStrictEqual(result, []);
    });

    it('should return the actual reference, not a copy', () => {
        const lines = ['original'];
        const sourceCode = new SourceCode('text', { lines });
        
        const result = sourceCode.getLines();
        result.push('modified');
        
        assert.strictEqual(result, lines);
        assert.deepStrictEqual(sourceCode.getLines(), ['original', 'modified']);
    });

    it('should return undefined when lines is not set', () => {
        // Simulate construction without lines (even though real constructor probably requires it)
        const sourceCode = new SourceCode('text', {});
        sourceCode.lines = undefined;
        
        const result = sourceCode.getLines();
        assert.strictEqual(result, undefined);
    });

    it('should return non-array values if somehow set', () => {
        const sourceCode = new SourceCode('text', { lines: ['normal'] });
        sourceCode.lines = 'not-an-array';
        
        const result = sourceCode.getLines();
        assert.strictEqual(result, 'not-an-array');
    });
});
