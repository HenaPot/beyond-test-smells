const assert = require('assert');
const path = require('path');
const es5 = require('es5-ext/object/define-property');

const { notEnumerableProp } = require('/UT/dataset/bluebird/src/util.js');

// Mock function for isPrimitive to simulate its behavior
function isPrimitive(value) {
    return value === null || (typeof value !== "object" && typeof value !== "function");
}

// Replace the actual `isPrimitive` logic in the module with the mock
const originalIsPrimitive = global.isPrimitive || (() => {});
global.isPrimitive = isPrimitive;

describe('notEnumerableProp', function() {

    after(function() {
        // Restore original `isPrimitive` logic
        global.isPrimitive = originalIsPrimitive;
    });

    it('should return primitive values as is', function() {
        assert.strictEqual(notEnumerableProp(null, 'test', 123), null);
        assert.strictEqual(notEnumerableProp(42, 'test', 123), 42);
        assert.strictEqual(notEnumerableProp('string', 'test', 123), 'string');
        assert.strictEqual(notEnumerableProp(true, 'test', 123), true);
    });

    it('should define a non-enumerable property on objects', function() {
        const obj = {};
        notEnumerableProp(obj, 'hidden', 123);
        assert.strictEqual(obj.hidden, 123);
        assert.strictEqual(Object.keys(obj).includes('hidden'), false);
    });

    it('should overwrite existing non-enumerable properties', function() {
        const obj = {};
        notEnumerableProp(obj, 'hidden', 123);
        notEnumerableProp(obj, 'hidden', 456);
        assert.strictEqual(obj.hidden, 456);
    });

    it('should define a configurable, writable property', function() {
        const obj = {};
        notEnumerableProp(obj, 'hidden', 789);
        const descriptor = Object.getOwnPropertyDescriptor(obj, 'hidden');
        assert.strictEqual(descriptor.configurable, true);
        assert.strictEqual(descriptor.writable, true);
    });

    it('should handle empty object', function() {
        const obj = {};
        notEnumerableProp(obj, 'prop', 'value');
        assert.strictEqual(obj.prop, 'value');
    });

    it('should not throw error for non-object primitives', function() {
        assert.doesNotThrow(() => notEnumerableProp(0, 'prop', 'value'));
        assert.doesNotThrow(() => notEnumerableProp(undefined, 'prop', 'value'));
    });

    it('should handle complex objects', function() {
        const obj = { existing: 1 };
        notEnumerableProp(obj, 'hidden', 'secret');
        assert.strictEqual(obj.hidden, 'secret');
        assert.strictEqual(Object.keys(obj).includes('hidden'), false);
        assert.strictEqual(obj.existing, 1);
    });

    it('should throw an error if es5.defineProperty fails', function() {
        const obj = {};
        const originalDefineProperty = es5.defineProperty;
        es5.defineProperty = () => { throw new TypeError('Mock error'); };
        
        assert.throws(() => notEnumerableProp(obj, 'prop', 'value'), TypeError);
        
        es5.defineProperty = originalDefineProperty; // restore original function
    });
});