// File Path: /UT/dataset/mindjs/packages/common/test/utils/inject.utils.test.js

const assert = require('assert');
const path = require('path');
const rewire = require('rewire');

// Importing the module to test
const injectUtils = rewire('/UT/dataset/mindjs/packages/common/src/utils/inject.utils.js');

// Getting private functions using rewire
const injectSyncFromTree = injectUtils.__get__('injectSyncFromTree');

// Mock functions for dependencies
function mockInjectSync(injector, token) {
    if (injector[token] !== undefined) {
        return injector[token];
    }
    return undefined;
}

function mockGet(obj, path) {
    const parts = path.split('.');
    let current = obj;
    for (const part of parts) {
        if (current[part] === undefined) return undefined;
        current = current[part];
    }
    return current;
}

function isFunction(fn) {
    return typeof fn === 'function';
}

// Mocking dependencies
injectUtils.__set__('injectSync', mockInjectSync);
injectUtils.__set__('get', mockGet);
injectUtils.__set__('isFunction', isFunction);

describe('injectSyncFromTree', function() {
    it('should return the injection result when present at the current level', function() {
        const injector = { 'token': 'value' };
        const result = injectSyncFromTree(injector, 'token');
        assert.strictEqual(result, 'value');
    });

    it('should return the notFoundValue when token is not found and no parent injector', function() {
        const injector = {};
        const result = injectSyncFromTree(injector, 'token', 'default');
        assert.strictEqual(result, 'default');
    });

    it('should recurse into parent injector when token is not found in current injector', function() {
        const parentInjector = { 'token': 'parentValue' };
        const injector = { parent: parentInjector };
        const result = injectSyncFromTree(injector, 'token');
        assert.strictEqual(result, 'parentValue');
    });

    it('should return notFoundValue if token is not found in parent chain', function() {
        const parentInjector = { parent: {} };
        const injector = { parent: parentInjector };
        const result = injectSyncFromTree(injector, 'token', 'default');
        assert.strictEqual(result, 'default');
    });

    it('should handle circular reference in parent injectors without stack overflow', function() {
        const parentInjector = {};
        const injector = { parent: parentInjector };
        parentInjector.parent = injector; // Circular reference

        const result = injectSyncFromTree(injector, 'token', 'default');
        assert.strictEqual(result, 'default');
    });

    it('should handle undefined injector gracefully', function() {
        const result = injectSyncFromTree(undefined, 'token', 'default');
        assert.strictEqual(result, 'default');
    });

    it('should handle null injector gracefully', function() {
        const result = injectSyncFromTree(null, 'token', 'default');
        assert.strictEqual(result, 'default');
    });

    it('should handle an injector with no parent property', function() {
        const injector = { 'token': 'value' };
        const result = injectSyncFromTree(injector, 'token', 'default');
        assert.strictEqual(result, 'value');
    });

    it('should handle an injector with non-function parent.get', function() {
        const injector = { parent: { get: 'not a function' } };
        const result = injectSyncFromTree(injector, 'token', 'default');
        assert.strictEqual(result, 'default');
    });
});