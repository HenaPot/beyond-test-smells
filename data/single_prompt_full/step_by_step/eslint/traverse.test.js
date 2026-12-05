const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.traverse', () => {
    it('should generate steps for a simple AST', () => {
        const ast = {
            type: 'Program',
            body: [
                {
                    type: 'ExpressionStatement',
                    expression: {
                        type: 'Literal',
                        value: 42
                    }
                }
            ]
        };
        
        const sourceCode = new SourceCode('42;', ast);
        const steps = sourceCode.traverse();
        
        assert(Array.isArray(steps), 'Should return an array of steps');
        assert(steps.length > 0, 'Should generate steps for non-empty AST');
        
        // Verify enter/leave steps are generated in pairs
        const enterSteps = steps.filter(step => step.phase === 1);
        const leaveSteps = steps.filter(step => step.phase === 2);
        assert.equal(enterSteps.length, leaveSteps.length, 'Should have matching enter/leave steps');
    });

    it('should cache steps for subsequent calls', () => {
        const ast = { type: 'Program', body: [] };
        const sourceCode = new SourceCode('', ast);
        
        const steps1 = sourceCode.traverse();
        const steps2 = sourceCode.traverse();
        
        assert.strictEqual(steps1, steps2, 'Should return cached steps on subsequent calls');
    });

    it('should set parent references on nodes', () => {
        const ast = {
            type: 'Program',
            body: [
                {
                    type: 'ExpressionStatement',
                    expression: {
                        type: 'Literal',
                        value: 42
                    }
                }
            ]
        };
        
        const sourceCode = new SourceCode('42;', ast);
        sourceCode.traverse();
        
        assert.strictEqual(ast.body[0].parent, ast, 'Should set parent reference');
        assert.strictEqual(ast.body[0].expression.parent, ast.body[0], 'Should set nested parent reference');
    });

    it('should work with empty AST', () => {
        const ast = { type: 'Program', body: [] };
        const sourceCode = new SourceCode('', ast);
        
        const steps = sourceCode.traverse();
        
        assert(Array.isArray(steps), 'Should return an array');
        assert.equal(steps.length, 2, 'Should generate enter/leave steps for Program node');
    });

    it('should use CodePathAnalyzer for ESTree ASTs', () => {
        const ast = {
            type: 'Program',
            body: [
                {
                    type: 'ExpressionStatement',
                    expression: {
                        type: 'Literal',
                        value: 42
                    }
                }
            ]
        };
        
        const sourceCode = new SourceCode('42;', ast);
        const steps = sourceCode.traverse();
        
        // For ESTree, we expect additional steps from CodePathAnalyzer
        assert(steps.some(step => step.target === 'onCodePathStart'), 'Should have code path steps for ESTree');
    });

    it('should not use CodePathAnalyzer for non-ESTree ASTs', () => {
        // Create a non-ESTree AST (no Program node)
        const ast = {
            type: 'CustomRoot',
            children: []
        };
        
        // Need to mock SourceCode since it normally expects ESTree
        const sourceCode = new SourceCode('', ast);
        sourceCode.isESTree = false;
        sourceCode.visitorKeys = { CustomRoot: ['children'] };
        
        const steps = sourceCode.traverse();
        
        // For non-ESTree, we shouldn't have code path steps
        assert(!steps.some(step => step.target === 'onCodePathStart'), 'Should not have code path steps for non-ESTree');
    });
});
