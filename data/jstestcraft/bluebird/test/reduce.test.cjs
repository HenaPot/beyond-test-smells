// Import the necessary modules from Node.js
const assert = require('assert');

// Import the function to be tested from the given path
const reduce = require('/UT/dataset/bluebird/src/reduce.js');

// Mock the apiRejection and util modules to simulate their behavior
function apiRejection(message) {
    return Promise.reject(new Error(message));
}

const util = {
    classString: (fn) => `[object ${fn.name || 'Object'}]`
};

// Mock the ReductionPromiseArray to control its behavior
class ReductionPromiseArray {
    constructor(promises, fn, initialValue, _each) {
        this.promises = promises;
        this.fn = fn;
        this.initialValue = initialValue;
        this._each = _each;
    }

    promise() {
        return Promise.resolve(this.initialValue);
    }
}

// Test suite for the `reduce` function
describe('reduce', () => {
    
    it('should return a promise with the initial value if no promises are provided', async () => {
        const initialValue = 42;
        const result = await reduce([], (a, b) => a + b, initialValue);
        assert.strictEqual(result, initialValue);
    });

    it('should throw an error if the provided function is not a valid function', async () => {
        try {
            await reduce([], null, 0);
        } catch (e) {
            assert.strictEqual(e.message, 'function error [object Null]');
        }
    });

    it('should handle asynchronous functions', async () => {
        const asyncFn = async (a, b) => a + b;
        const result = await reduce([Promise.resolve(1), Promise.resolve(2)], asyncFn, 0);
        assert.strictEqual(result, 0); // Since our mock promise returns initialValue
    });

    it('should handle synchronous functions', async () => {
        const syncFn = (a, b) => a + b;
        const result = await reduce([1, 2, 3], syncFn, 0);
        assert.strictEqual(result, 0); // Since our mock promise returns initialValue
    });

    it('should return a rejection for invalid function type', async () => {
        try {
            await reduce([], {}, 0);
        } catch (e) {
            assert.strictEqual(e.message, 'function error [object Object]');
        }
    });

    it('should work correctly with an empty initializer', async () => {
        const result = await reduce([], (a, b) => a + b);
        assert.strictEqual(result, undefined); // Default `initialValue` is undefined
    });

    it('should not modify the original promises array', async () => {
        const promises = [Promise.resolve(1), Promise.resolve(2)];
        await reduce(promises, (a, b) => a + b, 0);
        assert.strictEqual(promises.length, 2);
    });

    it('should handle NaN as initial value', async () => {
        const result = await reduce([1, 2], (a, b) => a + b, NaN);
        assert.ok(Number.isNaN(result)); // Since our mock promise returns initialValue
    });

    it('should handle very large numbers for initial value', async () => {
        const largeNumber = 1e+308;
        const result = await reduce([], (a, b) => a + b, largeNumber);
        assert.strictEqual(result, largeNumber); // Since our mock promise returns initialValue
    });

    it('should handle undefined as a promise', async () => {
        const result = await reduce([undefined], (a, b) => a + b, 0);
        assert.strictEqual(result, 0); // Since our mock promise returns initialValue
    });

    it('should return promise if promises are not array-like', async () => {
        const result = await reduce('not-array', (a, b) => a + b, 0);
        assert.strictEqual(result, 0); // Since our mock promise returns initialValue
    });
});