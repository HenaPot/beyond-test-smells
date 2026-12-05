const assert = require('assert');
const eslint = require('eslint');

describe('SourceCode.prototype.getScope', () => {
    let sourceCode;
    let mockScopeManager;
    let mockNode;
    let mockProgramNode;
    let mockFunctionExpressionNode;

    beforeEach(() => {
        // Setup mock scope manager
        mockScopeManager = {
            acquire: (node, inner) => {
                if (node.type === 'Program' && !inner) {
                    return { type: 'program', isGlobal: true };
                }
                if (node.type === 'FunctionExpression') {
                    return { 
                        type: 'function-expression-name', 
                        childScopes: [{ type: 'function' }] 
                    };
                }
                if (node.scopeType === 'block') {
                    return { type: 'block' };
                }
                return null;
            },
            scopes: [{ type: 'global' }]
        };

        // Setup mock nodes
        mockProgramNode = { type: 'Program', parent: null };
        mockFunctionExpressionNode = { 
            type: 'FunctionExpression', 
            parent: mockProgramNode 
        };
        mockNode = {
            type: 'Identifier',
            scopeType: 'block',
            parent: mockProgramNode
        };

        // Create SourceCode instance with mock data
        sourceCode = new eslint.SourceCode('', {});
        sourceCode.scopeManager = mockScopeManager;
        
        // Initialize cache - this is normally done internally
        sourceCode[caches] = new Map();
        sourceCode[caches].set('scopes', new WeakMap());
    });

    it('should throw TypeError when called without node', () => {
        assert.throws(
            () => sourceCode.getScope(),
            { name: 'TypeError', message: 'Missing required argument: node.' }
        );
    });

    it('should return cached scope when available', () => {
        const expectedScope = { type: 'cached' };
        sourceCode[caches].get('scopes').set(mockNode, expectedScope);
        
        const result = sourceCode.getScope(mockNode);
        assert.strictEqual(result, expectedScope);
    });

    it('should return outer scope for Program node', () => {
        const result = sourceCode.getScope(mockProgramNode);
        assert.strictEqual(result.type, 'program');
        assert.strictEqual(result.isGlobal, true);
    });

    it('should return containing scope for regular node', () => {
        const result = sourceCode.getScope(mockNode);
        assert.strictEqual(result.type, 'block');
    });

    it('should return child scope for function-expression-name', () => {
        const result = sourceCode.getScope(mockFunctionExpressionNode);
        assert.strictEqual(result.type, 'function');
    });

    it('should fall back to global scope when no other scope found', () => {
        const nodeWithNoParent = { type: 'Identifier' };
        const result = sourceCode.getScope(nodeWithNoParent);
        assert.strictEqual(result.type, 'global');
    });

    it('should cache the found scope', () => {
        const scopeCache = sourceCode[caches].get('scopes');
        assert.strictEqual(scopeCache.get(mockNode), undefined);
        
        const result = sourceCode.getScope(mockNode);
        assert.strictEqual(scopeCache.get(mockNode), result);
    });
});

// Symbol for accessing private cache - this would normally be imported from eslint
const caches = Symbol('eslint-source-code-caches');
