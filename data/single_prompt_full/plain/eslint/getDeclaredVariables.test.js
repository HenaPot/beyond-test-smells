const assert = require('assert');
const eslint = require('eslint');

describe('eslint.SourceCode.prototype.getDeclaredVariables', function() {
    it('should return an empty array for nodes that don\'t declare variables', function() {
        const code = '1 + 1;';
        const config = { parserOptions: { ecmaVersion: 2020 } };
        const engine = new eslint.ESLint({ useEslintrc: false, overrideConfig: config });
        
        // Create SourceCode instance
        const sourceCode = new eslint.SourceCode(code, engine);
        
        // Get the AST node (in this case, a BinaryExpression)
        const node = sourceCode.ast.body[0].expression;
        
        const variables = sourceCode.getDeclaredVariables(node);
        assert.deepStrictEqual(variables, []);
    });

    it('should return variables declared in VariableDeclaration nodes', function() {
        const code = 'const x = 1, y = 2;';
        const config = { parserOptions: { ecmaVersion: 2020 } };
        const engine = new eslint.ESLint({ useEslintrc: false, overrideConfig: config });
        
        const sourceCode = new eslint.SourceCode(code, engine);
        const node = sourceCode.ast.body[0];
        
        const variables = sourceCode.getDeclaredVariables(node);
        assert.strictEqual(variables.length, 2);
        assert.strictEqual(variables[0].name, 'x');
        assert.strictEqual(variables[1].name, 'y');
    });

    it('should return the function name for FunctionDeclaration nodes', function() {
        const code = 'function foo() {}';
        const config = { parserOptions: { ecmaVersion: 2020 } };
        const engine = new eslint.ESLint({ useEslintrc: false, overrideConfig: config });
        
        const sourceCode = new eslint.SourceCode(code, engine);
        const node = sourceCode.ast.body[0];
        
        const variables = sourceCode.getDeclaredVariables(node);
        assert.strictEqual(variables.length, 1);
        assert.strictEqual(variables[0].name, 'foo');
    });

    it('should handle block-scoped declarations correctly', function() {
        const code = 'let x = 1; { let y = 2; }';
        const config = { parserOptions: { ecmaVersion: 2020 } };
        const engine = new eslint.ESLint({ useEslintrc: false, overrideConfig: config });
        
        const sourceCode = new eslint.SourceCode(code, engine);
        
        // Test top-level declaration
        const topLevelNode = sourceCode.ast.body[0];
        const topVars = sourceCode.getDeclaredVariables(topLevelNode);
        assert.strictEqual(topVars.length, 1);
        assert.strictEqual(topVars[0].name, 'x');
        
        // Test block-scoped declaration
        const blockNode = sourceCode.ast.body[1].body.body[0];
        const blockVars = sourceCode.getDeclaredVariables(blockNode);
        assert.strictEqual(blockVars.length, 1);
        assert.strictEqual(blockVars[0].name, 'y');
    });
});
