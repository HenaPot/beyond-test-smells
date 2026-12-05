const { strict: assert } = require('assert');
const eslint = require('eslint');
const { describe, it } = require('mocha');

describe('eslint.SourceCode.prototype.traverse', () => {
    it('should return cached steps if they exist', () => {
        const sourceCode = new eslint.SourceCode('const x = 1;', {
            type: 'Program',
            body: []
        });
        
        // Manually set cached steps
        const mockSteps = ['step1', 'step2'];
        sourceCode._steps = mockSteps;

        const result = sourceCode.traverse();
        assert.deepEqual(result, mockSteps);
    });

    it('should generate steps for a simple AST without code path analysis', () => {
        const ast = {
            type: 'Program',
            body: [{
                type: 'VariableDeclaration',
                declarations: [{
                    type: 'VariableDeclarator',
                    id: { type: 'Identifier', name: 'x' },
                    init: { type: 'Literal', value: 1 }
                }]
            }]
        };

        const sourceCode = new eslint.SourceCode('const x = 1;', ast);
        sourceCode.isESTree = false; // Force non-ESTree path

        const steps = sourceCode.traverse();
        assert(Array.isArray(steps), 'Should return an array of steps');
        assert(steps.length > 0, 'Should generate steps for the AST');
        
        // Verify basic step structure
        steps.forEach(step => {
            assert(step, 'Step should not be null or undefined');
        });
    });

    it('should generate steps with enter and leave phases', () => {
        const ast = {
            type: 'Program',
            body: [{
                type: 'ExpressionStatement',
                expression: { type: 'Literal', value: 42 }
            }]
        };

        const sourceCode = new eslint.SourceCode('42;', ast);
        sourceCode.isESTree = false; // Force non-ESTree path

        const steps = sourceCode.traverse();
        const enterSteps = steps.filter(step => step.phase === 1);
        const leaveSteps = steps.filter(step => step.phase === 2);

        assert(enterSteps.length > 0, 'Should have enter steps');
        assert(leaveSteps.length > 0, 'Should have leave steps');
        assert.equal(enterSteps.length, leaveSteps.length, 'Number of enter and leave steps should match');
    });

    it('should use CodePathAnalyzer for ESTree ASTs', () => {
        const ast = {
            type: 'Program',
            body: [{
                type: 'FunctionDeclaration',
                id: { type: 'Identifier', name: 'foo' },
                body: { type: 'BlockStatement', body: [] }
            }]
        };

        const sourceCode = new eslint.SourceCode('function foo() {}', ast);
        sourceCode.isESTree = true; // Force ESTree path

        const steps = sourceCode.traverse();
        assert(Array.isArray(steps), 'Should return an array of steps');
        assert(steps.length > 0, 'Should generate steps for the AST');
    });

    it('should handle empty AST', () => {
        const ast = { type: 'Program', body: [] };
        const sourceCode = new eslint.SourceCode('', ast);
        
        const steps = sourceCode.traverse();
        assert(Array.isArray(steps), 'Should return an array');
        assert.equal(steps.length, 2, 'Should have enter and leave steps for Program node only');
    });
});
