const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.join', function() {
    it('should resolve with array of values when no callback provided', function() {
        const p1 = bluebird.resolve(1);
        const p2 = bluebird.resolve(2);
        
        return bluebird.join(p1, p2)
            .then(result => assert.deepStrictEqual(result, [1, 2]));
    });

    it('should call callback with resolved values when provided', function() {
        const p1 = bluebird.resolve('a');
        const p2 = bluebird.resolve('b');
        
        return bluebird.join(p1, p2, (a, b) => a + b)
            .then(result => assert.strictEqual(result, 'ab'));
    });

    it('should work with non-promise values', function() {
        return bluebird.join(1, 2, 3, (a, b, c) => a + b + c)
            .then(result => assert.strictEqual(result, 6));
    });

    it('should handle mixed promise and non-promise values', function() {
        const p1 = bluebird.resolve('x');
        
        return bluebird.join(p1, 'y', (a, b) => a + b)
            .then(result => assert.strictEqual(result, 'xy'));
    });

    it('should reject if any promise rejects', function() {
        const p1 = bluebird.resolve(1);
        const p2 = bluebird.reject(new Error('fail'));
        
        return bluebird.join(p1, p2)
            .then(() => assert.fail('should not resolve'), 
                  err => assert.strictEqual(err.message, 'fail'));
    });

    it('should work with single promise argument', function() {
        const p1 = bluebird.resolve(42);
        
        return bluebird.join(p1)
            .then(result => assert.deepStrictEqual(result, [42]));
    });

    it('should work with single non-promise argument', function() {
        return bluebird.join(99)
            .then(result => assert.deepStrictEqual(result, [99]));
    });

    it('should handle empty arguments', function() {
        return bluebird.join()
            .then(result => assert.deepStrictEqual(result, []));
    });

    it('should handle only callback provided', function() {
        return bluebird.join(() => 'empty')
            .then(result => assert.strictEqual(result, 'empty'));
    });

    it('should throw if last argument is not a function', function() {
        assert.throws(() => {
            bluebird.join(1, 2, 'not-a-function');
        }, /Expected the last argument to be a function/);
    });

    it('should maintain order of resolved values', function() {
        const slow = bluebird.delay(50).then(() => 'slow');
        const fast = bluebird.resolve('fast');
        
        return bluebird.join(slow, fast, (first, second) => {
            assert.strictEqual(first, 'slow');
            assert.strictEqual(second, 'fast');
        });
    });
});
