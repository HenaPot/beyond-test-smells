const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.prototype.getLoc', function() {
    it('should return the loc object when called with a node that has loc property', function() {
        // Create a mock node with loc property
        const mockNode = {
            loc: {
                start: { line: 1, column: 0 },
                end: { line: 1, column: 5 }
            }
        };

        // Create a SourceCode instance (though we're testing the prototype method)
        const sourceCode = new eslint.SourceCode('foo = bar;', {});

        // Get the loc using the method
        const result = sourceCode.getLoc(mockNode);

        // Verify the result matches exactly what we passed in
        assert.strictEqual(result, mockNode.loc);
        assert.deepStrictEqual(result.start, { line: 1, column: 0 });
        assert.deepStrictEqual(result.end, { line: 1, column: 5 });
    });

    it('should return undefined when called with a node that has no loc property', function() {
        // Create a mock node without loc property
        const mockNode = { type: 'Identifier', name: 'foo' };

        // Create a SourceCode instance
        const sourceCode = new eslint.SourceCode('foo = bar;', {});

        // Get the loc using the method
        const result = sourceCode.getLoc(mockNode);

        // Verify the result is undefined
        assert.strictEqual(result, undefined);
    });

    it('should return undefined when called with null', function() {
        // Create a SourceCode instance
        const sourceCode = new eslint.SourceCode('foo = bar;', {});

        // Get the loc using the method with null
        const result = sourceCode.getLoc(null);

        // Verify the result is undefined
        assert.strictEqual(result, undefined);
    });

    it('should return undefined when called with undefined', function() {
        // Create a SourceCode instance
        const sourceCode = new eslint.SourceCode('foo = bar;', {});

        // Get the loc using the method with undefined
        const result = sourceCode.getLoc(undefined);

        // Verify the result is undefined
        assert.strictEqual(result, undefined);
    });
});
