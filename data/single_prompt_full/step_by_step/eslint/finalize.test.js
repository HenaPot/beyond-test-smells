const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;
const { describe, it, beforeEach } = require('mocha');

describe('SourceCode.prototype.finalize', () => {
    let sourceCode;
    let cachesSymbol;
    let varsCache;
    let scopeManager;
    let globalScope;

    // Helper function to create a mock scope
    function createMockScope() {
        return {
            set: [],
            variables: [],
            through: [],
            childScopes: [],
            addDeclaredGlobals: function(globals) {
                this.set.push(...globals);
            },
            markExported: function(variables) {
                this.through.push(...variables);
            }
        };
    }

    beforeEach(() => {
        // Get the caches Symbol
        cachesSymbol = Object.getOwnPropertySymbols(SourceCode.prototype)
            .find(s => String(s) === 'Symbol(caches)');

        // Initialize mocks
        varsCache = new Map();
        globalScope = createMockScope();
        scopeManager = { scopes: [globalScope] };

        // Create SourceCode instance
        sourceCode = Object.create(SourceCode.prototype);
        sourceCode.scopeManager = scopeManager;
        sourceCode[cachesSymbol] = new Map([
            ['vars', varsCache]
        ]);
    });

    it('should handle config globals', () => {
        varsCache.set('configGlobals', { global1: true, global2: true });
        varsCache.set('inlineGlobals', new Map());
        varsCache.set('exportedVariables', null);

        sourceCode.finalize();

        assert.deepStrictEqual(globalScope.set, ['global1', 'global2']);
        assert.strictEqual(globalScope.through.length, 0);
    });

    it('should handle inline globals', () => {
        varsCache.set('configGlobals', {});
        varsCache.set('inlineGlobals', new Map([['inlineGlobal', true]]));
        varsCache.set('exportedVariables', null);

        sourceCode.finalize();

        assert.deepStrictEqual(globalScope.set, ['inlineGlobal']);
        assert.strictEqual(globalScope.through.length, 0);
    });

    it('should handle both config and inline globals', () => {
        varsCache.set('configGlobals', { global1: true });
        varsCache.set('inlineGlobals', new Map([['inlineGlobal', true]]));
        varsCache.set('exportedVariables', null);

        sourceCode.finalize();

        assert.deepStrictEqual(globalScope.set, ['global1', 'inlineGlobal']);
        assert.strictEqual(globalScope.through.length, 0);
    });

    it('should handle exported variables', () => {
        varsCache.set('configGlobals', {});
        varsCache.set('inlineGlobals', new Map());
        varsCache.set('exportedVariables', ['exportedVar']);

        sourceCode.finalize();

        assert.strictEqual(globalScope.set.length, 0);
        assert.deepStrictEqual(globalScope.through, ['exportedVar']);
    });

    it('should work with empty caches', () => {
        varsCache.set('configGlobals', {});
        varsCache.set('inlineGlobals', new Map());
        varsCache.set('exportedVariables', null);

        sourceCode.finalize();

        assert.strictEqual(globalScope.set.length, 0);
        assert.strictEqual(globalScope.through.length, 0);
    });

    it('should throw when scopeManager is missing', () => {
        delete sourceCode.scopeManager;

        assert.throws(() => {
            sourceCode.finalize();
        }, /scopeManager/);
    });

    it('should throw when global scope is missing', () => {
        sourceCode.scopeManager.scopes = [];

        assert.throws(() => {
            sourceCode.finalize();
        }, /global scope/);
    });
});
