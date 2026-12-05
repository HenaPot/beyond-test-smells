const assert = require('assert');
const eslint = require('eslint');

describe('SourceCode.prototype.getText', function() {
    let sourceCode;

    beforeEach(function() {
        // Setup a SourceCode instance with sample text
        sourceCode = new eslint.SourceCode({
            text: '0123456789',
            ast: {}
        });
    });

    it('should return full text when no node is provided', function() {
        assert.strictEqual(sourceCode.getText(), '0123456789');
        assert.strictEqual(sourceCode.getText(null), '0123456789');
        assert.strictEqual(sourceCode.getText(undefined), '0123456789');
    });

    it('should return node text when no before/after counts are provided', function() {
        const node = { range: [2, 5] }; // covers '234'
        assert.strictEqual(sourceCode.getText(node), '234');
    });

    it('should include extra characters before and after node', function() {
        const node = { range: [2, 5] };
        assert.strictEqual(sourceCode.getText(node, 1, 2), '123456');
    });

    it('should clamp to text boundaries when before/after exceed limits', function() {
        const node = { range: [2, 5] };
        // Before would go before start (0-10 is full text range)
        assert.strictEqual(sourceCode.getText(node, 5, 20), '0123456789');
        // After would go beyond end
        assert.strictEqual(sourceCode.getText(node, 0, 20), '23456789');
    });

    it('should handle zero before/after counts', function() {
        const node = { range: [2, 5] };
        assert.strictEqual(sourceCode.getText(node, 0, 0), '234');
    });

    it('should treat non-number before/after counts as zero', function() {
        const node = { range: [2, 5] };
        assert.strictEqual(sourceCode.getText(node, 'a', 'b'), '234');
        assert.strictEqual(sourceCode.getText(node, null, null), '234');
    });

    it('should handle negative before/after counts as zero', function() {
        const node = { range: [2, 5] };
        assert.strictEqual(sourceCode.getText(node, -1, -2), '234');
    });

    it('should handle node at text boundaries', function() {
        const startNode = { range: [0, 2] };
        const endNode = { range: [8, 10] };
        assert.strictEqual(sourceCode.getText(startNode, 1, 0), '01');
        assert.strictEqual(sourceCode.getText(endNode, 0, 1), '89');
    });
});
