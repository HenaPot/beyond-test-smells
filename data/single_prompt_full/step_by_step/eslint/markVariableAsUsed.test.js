const assert = require('assert');
const eslint = require('eslint');

describe('SourceCode.prototype.markVariableAsUsed', function() {
    // Helper to create a minimal SourceCode instance with a given scope structure
    function createSourceCode(scopes) {
        const ast = { type: 'Program' };
        const sourceCode = new eslint.SourceCode('', ast);
        
        // Mock scope chain
        sourceCode.getScope = function() {
            return scopes.currentScope;
        };
        
        sourceCode.ast = ast;
        return sourceCode;
    }

    it('should mark variable in current scope and return true', function() {
        const variable = { name: 'foo', eslintUsed: false };
        const scope = {
            type: 'function',
            variables: [variable],
            upper: null
        };
        
        const sourceCode = createSourceCode({ currentScope: scope });
        const result = sourceCode.markVariableAsUsed('foo');
        
        assert.strictEqual(result, true);
        assert.strictEqual(variable.eslintUsed, true);
    });

    it('should find and mark variable in parent scope', function() {
        const variable = { name: 'bar', eslintUsed: false };
        const parentScope = {
            type: 'function',
            variables: [variable],
            upper: null
        };
        const currentScope = {
            type: 'block',
            variables: [],
            upper: parentScope
        };
        
        const sourceCode = createSourceCode({ currentScope });
        const result = sourceCode.markVariableAsUsed('bar');
        
        assert.strictEqual(result, true);
        assert.strictEqual(variable.eslintUsed, true);
    });

    it('should check module scope first when in global scope with child scopes', function() {
        const moduleVariable = { name: 'mod', eslintUsed: false };
        const globalVariable = { name: 'mod', eslintUsed: false };
        
        const moduleScope = {
            type: 'module',
            variables: [moduleVariable],
            upper: null,
            block: { type: 'Program' }, // matches this.ast
            childScopes: []
        };
        
        const globalScope = {
            type: 'global',
            variables: [globalVariable],
            upper: null,
            childScopes: [moduleScope]
        };
        
        moduleScope.upper = globalScope;
        
        const sourceCode = createSourceCode({ currentScope: globalScope });
        sourceCode.ast = { type: 'Program' }; // matches moduleScope.block
        
        const result = sourceCode.markVariableAsUsed('mod');
        
        assert.strictEqual(result, true);
        assert.strictEqual(moduleVariable.eslintUsed, true);
        assert.strictEqual(globalVariable.eslintUsed, false); // shouldn't touch this
    });

    it('should return false when variable is not found', function() {
        const scope = {
            type: 'function',
            variables: [{ name: 'x', eslintUsed: false }],
            upper: null
        };
        
        const sourceCode = createSourceCode({ currentScope: scope });
        const result = sourceCode.markVariableAsUsed('nonexistent');
        
        assert.strictEqual(result, false);
    });

    it('should use ast as default refNode', function() {
        const variable = { name: 'default', eslintUsed: false };
        const scope = {
            type: 'function',
            variables: [variable],
            upper: null
        };
        
        const sourceCode = createSourceCode({ currentScope: scope });
        const result = sourceCode.markVariableAsUsed('default');
        
        assert.strictEqual(result, true);
        assert.strictEqual(variable.eslintUsed, true);
    });

    it('should handle empty variable lists in scopes', function() {
        const scope = {
            type: 'function',
            variables: [],
            upper: null
        };
        
        const sourceCode = createSourceCode({ currentScope: scope });
        const result = sourceCode.markVariableAsUsed('test');
        
        assert.strictEqual(result, false);
    });
});
