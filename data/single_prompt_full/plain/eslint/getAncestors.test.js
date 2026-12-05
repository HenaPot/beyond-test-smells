const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.prototype.getAncestors', function() {
    // Helper function to create a simple AST node structure
    function createNodeStructure() {
        const grandParent = { type: 'Program', parent: null };
        const parent = { type: 'FunctionDeclaration', parent: grandParent };
        const node = { type: 'Identifier', parent: parent };
        
        return { grandParent, parent, node };
    }

    it('should throw TypeError when node is not provided', function() {
        assert.throws(
            () => eslint.SourceCode.prototype.getAncestors(),
            {
                name: 'TypeError',
                message: 'Missing required argument: node.'
            }
        );
    });

    it('should return an empty array for root node (no ancestors)', function() {
        const rootNode = { type: 'Program', parent: null };
        const result = eslint.SourceCode.prototype.getAncestors(rootNode);
        
        assert.deepStrictEqual(result, []);
    });

    it('should return direct parent for node with one ancestor', function() {
        const parent = { type: 'Program', parent: null };
        const node = { type: 'Identifier', parent: parent };
        
        const result = eslint.SourceCode.prototype.getAncestors(node);
        
        assert.deepStrictEqual(result, [parent]);
    });

    it('should return all ancestors in order from parent to root', function() {
        const { grandParent, parent, node } = createNodeStructure();
        
        const result = eslint.SourceCode.prototype.getAncestors(node);
        
        assert.deepStrictEqual(result, [parent, grandParent]);
    });

    it('should return correct ancestors for deeper node structures', function() {
        const greatGrandParent = { type: 'Program', parent: null };
        const grandParent = { type: 'FunctionDeclaration', parent: greatGrandParent };
        const parent = { type: 'BlockStatement', parent: grandParent };
        const node = { type: 'Identifier', parent: parent };
        
        const result = eslint.SourceCode.prototype.getAncestors(node);
        
        assert.deepStrictEqual(result, [parent, grandParent, greatGrandParent]);
    });

    it('should not modify the original node structure', function() {
        const { grandParent, parent, node } = createNodeStructure();
        const originalParent = node.parent;
        const originalGrandParent = parent.parent;
        
        eslint.SourceCode.prototype.getAncestors(node);
        
        assert.strictEqual(node.parent, originalParent);
        assert.strictEqual(parent.parent, originalGrandParent);
    });
});
