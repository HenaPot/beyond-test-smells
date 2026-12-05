const assert = require('assert');
const eslint = require('eslint');
const SourceCode = eslint.SourceCode.prototype;

describe('SourceCode.prototype.getLoc', function() {
    it('should return loc when node has loc property', function() {
        const loc = { start: { line: 1, column: 0 }, end: { line: 1, column: 5 } };
        const node = { loc };
        assert.strictEqual(SourceCode.getLoc(node), loc);
    });

    it('should return undefined when node has no loc property', function() {
        const node = {};
        assert.strictEqual(SourceCode.getLoc(node), undefined);
    });

    it('should return undefined for null input', function() {
        assert.strictEqual(SourceCode.getLoc(null), undefined);
    });

    it('should return undefined for undefined input', function() {
        assert.strictEqual(SourceCode.getLoc(undefined), undefined);
    });

    it('should return undefined for primitive input', function() {
        assert.strictEqual(SourceCode.getLoc('string'), undefined);
        assert.strictEqual(SourceCode.getLoc(42), undefined);
        assert.strictEqual(SourceCode.getLoc(true), undefined);
    });

    it('should return exactly what is in the loc property', function() {
        const weirdLoc = { foo: 'bar', baz: 42 };
        const node = { loc: weirdLoc };
        assert.strictEqual(SourceCode.getLoc(node), weirdLoc);
    });
});
