const assert = require('assert');
const eslint = require('eslint');
const { ESLint } = eslint;

describe('markVariableAsUsed', function() {
    let sourceCode;

    before(function() {
        // Create a basic ESLint instance and parse some test code
        const linter = new ESLint();
        const code = `
            var globalVar = 1;
            let blockScoped = 2;
            function test() {
                var localVar = 3;
            }
        `;
        
        // Get the SourceCode object
        const linterResult = linter.lintText(code);
        const messages = linterResult[0].messages;
        assert.equal(messages.length, 0, 'Should have no lint errors in test code');
        
        const result = linter.lintTextSync(code);
        sourceCode = result[0].sourceCode;
    });

    it('should mark global var as used', function() {
        const result = sourceCode.markVariableAsUsed('globalVar');
        assert.strictEqual(result, true, 'Should find and mark globalVar');
        
        // Verify the variable was actually marked
        const globalScope = sourceCode.scopeManager.scopes[0];
        const variable = globalScope.variables.find(v => v.name === 'globalVar');
        assert.strictEqual(variable.eslintUsed, true, 'globalVar should be marked as used');
    });

    it('should mark block-scoped variable as used', function() {
        const result = sourceCode.markVariableAsUsed('blockScoped');
        assert.strictEqual(result, true, 'Should find and mark blockScoped');
        
        // Verify the variable was actually marked
        const globalScope = sourceCode.scopeManager.scopes[0];
        const variable = globalScope.variables.find(v => v.name === 'blockScoped');
        assert.strictEqual(variable.eslintUsed, true, 'blockScoped should be marked as used');
    });

    it('should mark local variable as used when given correct reference node', function() {
        // Find the function scope
        const functionScope = sourceCode.scopeManager.scopes.find(s => s.block.type === 'FunctionDeclaration');
        const result = sourceCode.markVariableAsUsed('localVar', functionScope.block);
        assert.strictEqual(result, true, 'Should find and mark localVar');
        
        // Verify the variable was actually marked
        const variable = functionScope.variables.find(v => v.name === 'localVar');
        assert.strictEqual(variable.eslintUsed, true, 'localVar should be marked as used');
    });

    it('should return false for undefined variable', function() {
        const result = sourceCode.markVariableAsUsed('nonexistent');
        assert.strictEqual(result, false, 'Should not find nonexistent variable');
    });

    it('should handle module scope correctly', function() {
        // Test with module code
        const linter = new ESLint({ overrideConfig: { parserOptions: { sourceType: 'module' } } });
        const moduleCode = `
            export const moduleVar = 1;
            var moduleScopedVar = 2;
        `;
        
        const result = linter.lintTextSync(moduleCode);
        const moduleSourceCode = result[0].sourceCode;
        
        // Test module-scoped variable
        const marked = moduleSourceCode.markVariableAsUsed('moduleScopedVar');
        assert.strictEqual(marked, true, 'Should find and mark module-scoped var');
        
        // Verify the variable was marked
        const moduleScope = moduleSourceCode.scopeManager.scopes.find(s => s.type === 'module');
        const variable = moduleScope.variables.find(v => v.name === 'moduleScopedVar');
        assert.strictEqual(variable.eslintUsed, true, 'moduleScopedVar should be marked as used');
    });
});
