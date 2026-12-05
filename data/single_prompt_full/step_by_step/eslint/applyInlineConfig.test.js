const assert = require('assert');
const eslint = require('eslint');
const sinon = require('sinon');

describe('SourceCode.prototype.applyInlineConfig', function() {
    let SourceCode;
    let sourceCode;

    before(function() {
        SourceCode = eslint.SourceCode;
    });

    beforeEach(function() {
        // Create a mock SourceCode instance
        sourceCode = Object.create(SourceCode.prototype);
        
        // Mock getInlineConfigNodes to return test comments
        sourceCode.getInlineConfigNodes = function() {
            return this.testComments || [];
        };

        // Initialize caches
        const caches = Symbol.for('caches');
        sourceCode[caches] = new Map();
        sourceCode[caches].set('vars', new Map());
    });

    it('should process valid eslint config comments', function() {
        sourceCode.testComments = [
            {
                value: 'eslint semi: ["error", "always"]',
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 30 } }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        
        assert.deepStrictEqual(result.problems, []);
        assert.strictEqual(result.configs.length, 1);
        assert.deepStrictEqual(result.configs[0].config, {
            rules: { semi: ['error', 'always'] }
        });
    });

    it('should report problems for invalid eslint config', function() {
        sourceCode.testComments = [
            {
                value: 'eslint {invalid json}',
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 20 } }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        
        assert.strictEqual(result.configs.length, 0);
        assert.strictEqual(result.problems.length, 1);
        assert.match(result.problems[0].message, /(Unexpected token|JSON)/i);
    });

    it('should process global declarations', function() {
        sourceCode.testComments = [
            {
                value: 'global var1:readonly var2:writable',
                loc: { start: { line: 1, column: 0 }, end: { line: 1, column: 30 } }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        const varsCache = sourceCode[Symbol.for('caches')].get('vars');
        const globals = varsCache.get('inlineGlobals');
        
        assert.deepStrictEqual(result.problems, []);
        assert.strictEqual(Object.keys(globals).length, 2);
        assert.strictEqual(globals.var1.value, 'readonly');
        assert.strictEqual(globals.var2.value, 'writable');
    });

    it('should handle duplicate global declarations', function() {
        sourceCode.testComments = [
            {
                value: 'global var1:readonly',
                loc: { line: 1 }
            },
            {
                value: 'global var1:writable',
                loc: { line: 2 }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        const varsCache = sourceCode[Symbol.for('caches')].get('vars');
        const globals = varsCache.get('inlineGlobals');
        
        assert.deepStrictEqual(result.problems, []);
        assert.strictEqual(globals.var1.comments.length, 2);
        assert.strictEqual(globals.var1.value, 'writable');
    });

    it('should process exported variables', function() {
        sourceCode.testComments = [
            {
                value: 'exported var1, var2',
                loc: { line: 1 }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        const varsCache = sourceCode[Symbol.for('caches')].get('vars');
        const exported = varsCache.get('exportedVariables');
        
        assert.deepStrictEqual(result.problems, []);
        assert.deepStrictEqual(exported, { var1: true, var2: true });
    });

    it('should report errors for invalid global values', function() {
        sourceCode.testComments = [
            {
                value: 'global var1:invalid',
                loc: { line: 1 }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        
        assert.strictEqual(result.problems.length, 1);
        assert.match(result.problems[0].message, /Invalid global/i);
    });

    it('should ignore unknown directives', function() {
        sourceCode.testComments = [
            {
                value: 'unknown directive',
                loc: { line: 1 }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        
        assert.deepStrictEqual(result.problems, []);
        assert.deepStrictEqual(result.configs, []);
    });

    it('should handle multiple directive types', function() {
        sourceCode.testComments = [
            {
                value: 'eslint semi: "error"',
                loc: { line: 1 }
            },
            {
                value: 'global var1:readonly',
                loc: { line: 2 }
            },
            {
                value: 'exported var1',
                loc: { line: 3 }
            }
        ];

        const result = sourceCode.applyInlineConfig();
        const varsCache = sourceCode[Symbol.for('caches')].get('vars');
        
        assert.deepStrictEqual(result.problems, []);
        assert.strictEqual(result.configs.length, 1);
        assert.ok(varsCache.get('inlineGlobals').var1);
        assert.ok(varsCache.get('exportedVariables').var1);
    });
});
