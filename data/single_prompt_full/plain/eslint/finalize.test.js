const assert = require('assert');
const eslint = require('eslint');
const { SourceCode } = eslint;

describe('SourceCode.prototype.finalize', () => {
    it('should add declared globals to the global scope', () => {
        // Create a mock scope manager with a global scope
        const globalScope = {
            variables: [],
            through: [],
            set: new Set(),
            throughCount: 0
        };
        const scopeManager = {
            scopes: [globalScope]
        };

        // Create a mock vars cache
        const varsCache = new Map();
        varsCache.set('configGlobals', {
            globalVar1: true,
            globalVar2: true
        });
        varsCache.set('inlineGlobals', {
            globalVar3: true
        });
        varsCache.set('exportedVariables', null);

        // Create a mock caches map
        const caches = Symbol('caches');
        const cachesMap = new Map();
        cachesMap.set('vars', varsCache);

        // Create a SourceCode instance with mocks
        const sourceCode = Object.create(SourceCode.prototype);
        sourceCode.scopeManager = scopeManager;
        sourceCode[caches] = cachesMap;

        // Call the finalize method
        sourceCode.finalize();

        // Verify the globals were added to the scope
        assert.strictEqual(globalScope.variables.length, 3);
        assert.strictEqual(globalScope.through.length, 0);
    });

    it('should mark exported variables when present', () => {
        // Create a mock scope manager with a global scope
        const globalScope = {
            variables: [],
            through: [],
            set: new Set(),
            throughCount: 0
        };
        const scopeManager = {
            scopes: [globalScope]
        };

        // Create a mock vars cache with exported variables
        const varsCache = new Map();
        varsCache.set('configGlobals', {});
        varsCache.set('inlineGlobals', {});
        varsCache.set('exportedVariables', new Set(['exportedVar']));

        // Create a mock caches map
        const caches = Symbol('caches');
        const cachesMap = new Map();
        cachesMap.set('vars', varsCache);

        // Create a SourceCode instance with mocks
        const sourceCode = Object.create(SourceCode.prototype);
        sourceCode.scopeManager = scopeManager;
        sourceCode[caches] = cachesMap;

        // Call the finalize method
        sourceCode.finalize();

        // Verify the exported variables were processed
        // Note: The actual markExportedVariables implementation would need to be mocked
        // or we'd need to check for specific side effects
        assert.strictEqual(globalScope.variables.length, 0);
    });

    it('should handle empty globals and exports', () => {
        // Create a mock scope manager with a global scope
        const globalScope = {
            variables: [],
            through: [],
            set: new Set(),
            throughCount: 0
        };
        const scopeManager = {
            scopes: [globalScope]
        };

        // Create an empty vars cache
        const varsCache = new Map();
        varsCache.set('configGlobals', {});
        varsCache.set('inlineGlobals', {});
        varsCache.set('exportedVariables', null);

        // Create a mock caches map
        const caches = Symbol('caches');
        const cachesMap = new Map();
        cachesMap.set('vars', varsCache);

        // Create a SourceCode instance with mocks
        const sourceCode = Object.create(SourceCode.prototype);
        sourceCode.scopeManager = scopeManager;
        sourceCode[caches] = cachesMap;

        // Call the finalize method
        sourceCode.finalize();

        // Verify nothing was added
        assert.strictEqual(globalScope.variables.length, 0);
        assert.strictEqual(globalScope.through.length, 0);
    });
});
