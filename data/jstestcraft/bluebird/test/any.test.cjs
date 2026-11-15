// Import necessary modules
const assert = require('assert');
const SomePromiseArray = require('/UT/dataset/bluebird/src/SomePromiseArray');
const any = require('/UT/dataset/bluebird/src/any');

describe('any', function() {
    it('should return a promise that resolves if one promise resolves', async function() {
        const promise1 = Promise.reject(new Error('Reject'));
        const promise2 = Promise.resolve(42);
        
        const result = any([promise1, promise2]);
        const value = await result;
        
        assert.strictEqual(value, 42);
    });

    it('should return a promise that eventually rejects if all promises are rejected', async function() {
        const promise1 = Promise.reject(new Error('Reject 1'));
        const promise2 = Promise.reject(new Error('Reject 2'));
        
        const result = any([promise1, promise2]);
        
        await assert.rejects(result, {
            message: /Reject/
        });
    });

    it('should handle an empty array of promises', async function() {
        const result = any([]);
        
        await assert.rejects(result, {
            message: /No promises were passed/
        });
    });

    it('should handle promises with different types of input', async function() {
        const promise1 = Promise.resolve(true);
        const promise2 = Promise.resolve('string');
        const promise3 = Promise.resolve(100);
        
        const result = any([promise1, promise2, promise3]);
        const value = await result;
        
        assert.ok([true, 'string', 100].includes(value));
    });

    it('should throw an error if non-iterable is passed', function() {
        assert.throws(() => any(null), {
            name: 'TypeError',
            message: /Cannot read/
        });
    });

    it('should throw an error for invalid input types', function() {
        assert.throws(() => any(123), {
            name: 'TypeError',
            message: /not iterable/
        });
    });

    // Mocking SomePromiseArray for edge case testing
    it('should correctly initialize SomePromiseArray', function() {
        const promise1 = Promise.resolve(1);

        // Mocking the SomePromiseArray methods
        const mockSomePromiseArray = {
            promise: () => ({
                isPending: () => true
            }),
            setHowMany: () => {},
            setUnwrap: () => {},
            init: () => {}
        };

        const originalSomePromiseArray = SomePromiseArray;
        SomePromiseArray = function(promises) {
            assert.deepStrictEqual(promises, [promise1]);
            return mockSomePromiseArray;
        };

        try {
            const result = any([promise1]);
            assert.ok(result);
        } finally {
            SomePromiseArray = originalSomePromiseArray;
        }
    });
});