const assert = require('assert');
const eslint = require('eslint');
const { AST_NODE_TYPES } = require('@typescript-eslint/types');

describe('isGlobalReference', function() {
    let sourceCode;

    before(function() {
        // Create a basic SourceCode instance with a scope manager
        const linter = new eslint.Linter();
        const code = "const local = 1; globalVar;";
        const config = { rules: {}, parserOptions: { ecmaVersion: 2020 } };
        const messages = linter.verify(code, config);
        
        // Get the SourceCode instance created during linting
        sourceCode = linter.getSourceCode();
    });

    it('should throw TypeError when node is missing', function() {
        assert.throws(
            () => sourceCode.isGlobalReference(),
            TypeError,
            "Missing required argument: node."
        );
    });

    it('should return false for non-Identifier nodes', function() {
        const literalNode = { type: AST_NODE_TYPES.Literal, value: 42 };
        assert.strictEqual(sourceCode.isGlobalReference(literalNode), false);

        const memberExprNode = { 
            type: AST_NODE_TYPES.MemberExpression,
            object: { type: AST_NODE_TYPES.Identifier, name: 'foo' },
            property: { type: AST_NODE_TYPES.Identifier, name: 'bar' }
        };
        assert.strictEqual(sourceCode.isGlobalReference(memberExprNode), false);
    });

    it('should return false for local variable identifiers', function() {
        const localVarNode = { type: AST_NODE_TYPES.Identifier, name: 'local' };
        assert.strictEqual(sourceCode.isGlobalReference(localVarNode), false);
    });

    it('should return true for global variable identifiers', function() {
        const globalVarNode = { type: AST_NODE_TYPES.Identifier, name: 'globalVar' };
        assert.strictEqual(sourceCode.isGlobalReference(globalVarNode), true);
    });

    it('should cache results for subsequent calls', function() {
        const globalVarNode = { type: AST_NODE_TYPES.Identifier, name: 'globalVar' };
        
        // First call (not cached)
        const firstResult = sourceCode.isGlobalReference(globalVarNode);
        assert.strictEqual(firstResult, true);
        
        // Second call (should be cached)
        const secondResult = sourceCode.isGlobalReference(globalVarNode);
        assert.strictEqual(secondResult, true);
        
        // Verify it's actually using cache by modifying the scope manager
        sourceCode.scopeManager.scopes[0].set.delete('globalVar');
        const cachedResult = sourceCode.isGlobalReference(globalVarNode);
        assert.strictEqual(cachedResult, true); // Still true because cached
    });

    it('should return false for undefined variables', function() {
        const unknownVarNode = { type: AST_NODE_TYPES.Identifier, name: 'unknownVar' };
        assert.strictEqual(sourceCode.isGlobalReference(unknownVarNode), false);
    });
});
