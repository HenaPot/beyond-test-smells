// Import the function or module to be tested
// Assuming the `bind` function is the one that needs to be tested and it's the default export
const assert = require('assert');
const bind = require('/UT/dataset/bluebird/src/bind.js');

describe('bind function', function () {

    // Test case: Valid function and context
    it('should bind the function to the given context', function () {
        const context = { value: 42 };
        function testFunc() {
            return this.value;
        }
        const boundFunc = bind(testFunc, context);
        assert.strictEqual(boundFunc(), 42);
    });

    // Test case: No function passed
    it('should throw a TypeError when no function is provided', function () {
        assert.throws(() => {
            bind(null, {});
        }, TypeError);
    });

    // Test case: Function without context
    it('should bind function to undefined context', function () {
        function testFunc() {
            return this;
        }
        const boundFunc = bind(testFunc);
        assert.strictEqual(boundFunc(), undefined);
    });

    // Test case: Function with primitive types as context
    it('should bind the function to primitive context values', function () {
        function testFunc() {
            return typeof this;
        }

        let boundFunc = bind(testFunc, 10);
        assert.strictEqual(boundFunc(), 'number');

        boundFunc = bind(testFunc, 'test');
        assert.strictEqual(boundFunc(), 'string');

        boundFunc = bind(testFunc, true);
        assert.strictEqual(boundFunc(), 'boolean');
    });

    // Test case: Function with edge case context values
    it('should handle edge case context values', function () {
        function testFunc() {
            return this;
        }

        let boundFunc = bind(testFunc, null);
        assert.strictEqual(boundFunc(), null);

        boundFunc = bind(testFunc, undefined);
        assert.strictEqual(boundFunc(), undefined);

        boundFunc = bind(testFunc, NaN);
        assert.ok(Number.isNaN(boundFunc()));
    });

    // Test case: Extra arguments passed to bind
    it('should prepend additional arguments to the function', function () {
        function testFunc(arg1, arg2) {
            return arg1 + arg2;
        }
        const boundFunc = bind(testFunc, null, 5);
        assert.strictEqual(boundFunc(3), 8);
    });

    // Test case: Bound function called with new
    it('should ignore context when called with new', function () {
        function TestConstructor() {
            this.value = 100;
        }
        const boundFunc = bind(TestConstructor, { value: 200 });
        const instance = new boundFunc();
        assert.strictEqual(instance.value, 100);
    });

    // Test case: Handle large number of arguments
    it('should handle binding with a large number of arguments', function () {
        function sum() {
            return Array.from(arguments).reduce((acc, val) => acc + val, 0);
        }
        const args = Array(1000).fill(1);
        const boundFunc = bind(sum, null, ...args);
        assert.strictEqual(boundFunc(), 1000);
    });

    // Test case: Context with special properties (e.g., readonly, non-enumerable)
    it('should bind the function with context having special properties', function () {
        const context = Object.defineProperty({}, 'value', {
            value: 42,
            writable: false,
            enumerable: false,
        });
        function testFunc() {
            return this.value;
        }
        const boundFunc = bind(testFunc, context);
        assert.strictEqual(boundFunc(), 42);
    });

    // Test case: Function that returns a promise
    it('should correctly bind function returning a promise', async function () {
        function asyncFunc() {
            return Promise.resolve(this.value);
        }
        const boundFunc = bind(asyncFunc, { value: 300 });
        const result = await boundFunc();
        assert.strictEqual(result, 300);
    });

    // Test case: Test with a function throwing an error
    it('should propagate errors from the wrapped function', function () {
        function errorFunc() {
            throw new Error('Test error');
        }
        const boundFunc = bind(errorFunc);
        assert.throws(boundFunc, /Test error/);
    });

    // Test case: Verify handling of very deep recursion
    it('should handle deep recursion without stack overflow', function () {
        function recursiveFunc(n) {
            if (n === 0) return 0;
            return 1 + boundFunc(n - 1);
        }
        const boundFunc = bind(recursiveFunc);
        assert.strictEqual(boundFunc(10000), 10000); // Test with large recursion depth
    });

    // Test case: Handling of different data types as arguments
    it('should handle binding functions with various argument types', function () {
        function testFunc(a, b, c) {
            return `${typeof a}-${b}-${c}`;
        }
        const boundFunc = bind(testFunc, null, 5, 'hello', true);
        assert.strictEqual(boundFunc(), 'number-hello-true');
    });
});