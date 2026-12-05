const assert = require('assert');
const eslint = require('eslint');
const { ESLint } = eslint;

describe('SourceCode.prototype.getScope', function() {
    let sourceCode;
    let scopeManager;
    const text = 'const x = 1; function foo() { const y = 2; }';
    
    before(async function() {
        // Initialize ESLint and parse test code
        const linter = new ESLint();
        const results = await linter.lintText(text);
        sourceCode = results[0].sourceCode;
        scopeManager = sourceCode.scopeManager;
    });

    it('should throw TypeError when called without a node', function() {
        assert.throws(
            () => sourceCode.getScope(),
            {
                name: 'TypeError',
                message: 'Missing required argument: node.'
            }
        );
    });

    it('should return same scope for same node (caching)', function() {
        const node = sourceCode.ast.body[0]; // First statement (const x = 1)
        const scope1 = sourceCode.getScope(node);
        const scope2 = sourceCode.getScope(node);
        
        assert.strictEqual(scope1, scope2);
    });

    it('should return correct scope for Program node', function() {
        const programScope = sourceCode.getScope(sourceCode.ast);
        assert.strictEqual(programScope.type, 'global');
        assert.strictEqual(programScope.block.type, 'Program');
    });

    it('should return correct scope for variable declaration', function() {
        const node = sourceCode.ast.body[0]; // const x = 1
        const scope = sourceCode.getScope(node);
        
        assert.strictEqual(scope.type, 'global');
        assert.strictEqual(scope.block.type, 'Program');
    });

    it('should return correct scope for function declaration body', function() {
        const functionNode = sourceCode.ast.body[1]; // function foo
        const bodyNode = functionNode.body;
        const scope = sourceCode.getScope(bodyNode.body[0]); // const y = 2
        
        assert.strictEqual(scope.type, 'function');
        assert.strictEqual(scope.block.type, 'BlockStatement');
    });

    it('should return the global scope when no specific scope found', function() {
        // Create a mock node with no scope
        const mockNode = { type: 'MockNode', parent: sourceCode.ast };
        const scope = sourceCode.getScope(mockNode);
        
        assert.strictEqual(scope, scopeManager.scopes[0]);
        assert.strictEqual(scope.type, 'global');
    });

    it('should handle function-expression-name scope correctly', function() {
        // Setup requires more complex code with function expression
        const text = 'const foo = function bar() {};';
        const linter = new ESLint();
        
        return linter.lintText(text).then(results => {
            const sc = results[0].sourceCode;
            const funcExpr = sc.ast.body[0].declarations[0].init;
            const scope = sc.getScope(funcExpr);
            
            assert.strictEqual(scope.type, 'function');
            assert.notStrictEqual(scope.block, funcExpr);
        });
    });
});
