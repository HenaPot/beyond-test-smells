const assert = require('assert');
const eslint = require('eslint');
const { ESLint } = eslint;
const { SourceCode } = eslint;

describe('SourceCode.prototype.isGlobalReference', function() {
    let sourceCode;
    const code = `
        const local = 1;
        globalVar = 2;
        function test() {
            const localVar = 3;
        }
    `;

    before(function() {
        const linter = new ESLint();
        const results = linter.lintText(code, { 
            parserOptions: { ecmaVersion: 2020 },
            rules: {}
        });
        const result = results[0];
        sourceCode = new SourceCode(result.source, result.ast);
    });

    it('should throw TypeError when node is missing', function() {
        assert.throws(
            () => sourceCode.isGlobalReference(),
            {
                name: 'TypeError',
                message: 'Missing required argument: node.'
            }
        );
    });

    it('should return false for non-Identifier nodes', function() {
        const literalNode = sourceCode.ast.body[0].declarations[0].init;
        assert.strictEqual(sourceCode.isGlobalReference(literalNode), false);
    });

    it('should return false for locally declared variables', function() {
        const localVarNode = sourceCode.ast.body[0].declarations[0].id;
        assert.strictEqual(sourceCode.isGlobalReference(localVarNode), false);
    });

    it('should return true for implicit global references', function() {
        // Find the globalVar assignment node
        const globalVarNode = sourceCode.ast.body[1].expression.left;
        assert.strictEqual(sourceCode.isGlobalReference(globalVarNode), true);
    });

    it('should return false for function-scoped variables', function() {
        const localVarNode = sourceCode.ast.body[2].body.body[0].declarations[0].id;
        assert.strictEqual(sourceCode.isGlobalReference(localVarNode), false);
    });

    it('should cache results for subsequent calls', function() {
        const globalVarNode = sourceCode.ast.body[1].expression.left;
        const result1 = sourceCode.isGlobalReference(globalVarNode);
        const result2 = sourceCode.isGlobalReference(globalVarNode);
        assert.strictEqual(result1, result2);
        
        // Verify the cache was hit by modifying the AST and checking the same node
        globalVarNode.name = 'modifiedName';
        const result3 = sourceCode.isGlobalReference(globalVarNode);
        assert.strictEqual(result3, result1, 'Cache should return same result even after modification');
    });
});
