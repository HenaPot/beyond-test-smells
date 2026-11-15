// Import required modules
const assert = require('assert');
const { isReferenceToGlobalVariable } = require('/UT/dataset/eslint/lib/rules/utils/ast-utils.js');

describe('isReferenceToGlobalVariable', function() {

    function createMockScope(references) {
        return { references };
    }

    function createMockReference(identifier, resolved) {
        return { identifier, resolved };
    }

    function createMockResolved(scopeType, defsLength) {
        return {
            scope: { type: scopeType },
            defs: new Array(defsLength)
        };
    }

    it('should return true if reference resolves to a global variable with no defs', function() {
        const node = {};
        const reference = createMockReference(node, createMockResolved('global', 0));
        const scope = createMockScope([reference]);
        
        const result = isReferenceToGlobalVariable(scope, node);
        assert.strictEqual(result, true);
    });

    it('should return false if reference resolves to a non-global scope', function() {
        const node = {};
        const reference = createMockReference(node, createMockResolved('local', 0));
        const scope = createMockScope([reference]);

        const result = isReferenceToGlobalVariable(scope, node);
        assert.strictEqual(result, false);
    });

    it('should return false if reference has definitions', function() {
        const node = {};
        const reference = createMockReference(node, createMockResolved('global', 1));
        const scope = createMockScope([reference]);

        const result = isReferenceToGlobalVariable(scope, node);
        assert.strictEqual(result, false);
    });

    it('should return false if node is not referenced', function() {
        const node = {};
        const reference = createMockReference({}, createMockResolved('global', 0));
        const scope = createMockScope([reference]);

        const result = isReferenceToGlobalVariable(scope, node);
        assert.strictEqual(result, false);
    });

    it('should handle empty scope references', function() {
        const node = {};
        const scope = createMockScope([]);

        const result = isReferenceToGlobalVariable(scope, node);
        assert.strictEqual(result, false);
    });

    it('should handle null and undefined inputs gracefully', function() {
        const result1 = isReferenceToGlobalVariable(null, {});
        const result2 = isReferenceToGlobalVariable(undefined, {});
        const result3 = isReferenceToGlobalVariable(createMockScope([createMockReference({}, null)]), {});

        assert.strictEqual(result1, false);
        assert.strictEqual(result2, false);
        assert.strictEqual(result3, false);
    });

    it('should handle edge cases with complex reference structures', function() {
        const node = {};
        const complexReference = {
            identifier: node,
            resolved: {
                scope: { type: 'global' },
                defs: [],
                extraProperty: 'irrelevant'
            }
        };
        const scope = createMockScope([complexReference]);

        const result = isReferenceToGlobalVariable(scope, node);
        assert.strictEqual(result, true);
    });

});