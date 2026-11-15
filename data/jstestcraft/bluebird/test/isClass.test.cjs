// Import the necessary modules and the function to be tested
const assert = require('assert');
const { isClass } = require('/UT/dataset/bluebird/src/util');
const es5 = require('es5');

describe('isClass', function () {

    before(() => {
        // Mock es5 object
        es5.names = (obj) => Object.getOwnPropertyNames(obj);
        es5.isES5 = true;
    });

    it('should return true for a valid class', function () {
        class TestClass {
            method() { }
        }
        assert.strictEqual(isClass(TestClass), true);
    });

    it('should return false for a regular function', function () {
        function testFunction() { }
        assert.strictEqual(isClass(testFunction), false);
    });

    it('should handle functions with prototype properties', function () {
        function testFunction() { }
        testFunction.prototype.method = function() {};
        assert.strictEqual(isClass(testFunction), true);
    });

    it('should return false for functions with only constructor in prototype', function () {
        function testFunction() {}
        testFunction.prototype.constructor = testFunction;
        assert.strictEqual(isClass(testFunction), false);
    });

    it('should handle functions with "this" assignment and static methods', function () {
        function testFunction() { this.value = 42; }
        testFunction.staticMethod = function() {};
        assert.strictEqual(isClass(testFunction), true);
    });

    it('should return false for non-function types', function () {
        assert.strictEqual(isClass(null), false);
        assert.strictEqual(isClass(undefined), false);
        assert.strictEqual(isClass({}), false);
        assert.strictEqual(isClass([]), false);
        assert.strictEqual(isClass('string'), false);
        assert.strictEqual(isClass(123), false);
    });

    it('should catch exceptions and return false', function () {
        const faultyFunction = { prototype: null };
        assert.strictEqual(isClass(faultyFunction), false);
    });

    it('should handle ES5 detection correctly', function () {
        es5.isES5 = false;
        function testFunction() { this.value = 42; }
        assert.strictEqual(isClass(testFunction), false);
        es5.isES5 = true; // Reset the flag for other tests
    });

    it('should handle edge case with empty function', function () {
        function emptyFunction() {}
        assert.strictEqual(isClass(emptyFunction), false);
    });

    it('should handle functions with large prototype', function () {
        function largePrototypeFunction() {}
        for (let i = 0; i < 1000; i++) {
            largePrototypeFunction.prototype[`method${i}`] = function() {};
        }
        assert.strictEqual(isClass(largePrototypeFunction), true);
    });

    // Test path traversal and injection scenarios
    it('should not be affected by path traversal patterns', function () {
        function traversalFunction() { "../../../etc/passwd"; }
        assert.strictEqual(isClass(traversalFunction), false);
    });
});