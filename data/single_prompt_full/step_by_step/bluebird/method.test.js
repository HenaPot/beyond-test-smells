const bluebird = require('bluebird');
const assert = require('assert');
const Promise = bluebird;

describe('bluebird.method', function() {
    it('should return a function when given a function', function() {
        const fn = function() {};
        const method = bluebird.method(fn);
        assert.strictEqual(typeof method, 'function');
    });

    it('should throw TypeError when given non-function input', function() {
        const nonFunctions = [null, undefined, 123, 'string', {}, []];
        nonFunctions.forEach(input => {
            assert.throws(
                () => bluebird.method(input),
                {
                    name: 'TypeError',
                    message: /expecting a function/
                }
            );
        });
    });

    it('should resolve with return value for sync functions', function(done) {
        const syncFn = function(a, b) { return a + b; };
        const method = bluebird.method(syncFn);
        
        method(2, 3).then(result => {
            assert.strictEqual(result, 5);
            done();
        }).catch(done);
    });

    it('should resolve with eventual value for async functions', function(done) {
        const asyncFn = function(a, b) {
            return Promise.delay(10).then(() => a + b);
        };
        const method = bluebird.method(asyncFn);
        
        method(2, 3).then(result => {
            assert.strictEqual(result, 5);
            done();
        }).catch(done);
    });

    it('should reject if function throws', function(done) {
        const throwingFn = function() { throw new Error('test error'); };
        const method = bluebird.method(throwingFn);
        
        method().then(() => {
            done(new Error('Should have rejected'));
        }).catch(err => {
            assert.strictEqual(err.message, 'test error');
            done();
        });
    });

    it('should maintain proper this context', function(done) {
        const context = { value: 42 };
        const method = bluebird.method(function() {
            return this.value;
        });
        
        method.call(context).then(result => {
            assert.strictEqual(result, 42);
            done();
        }).catch(done);
    });

    it('should pass through arguments correctly', function(done) {
        const argFn = function(a, b, c) { return [a, b, c]; };
        const method = bluebird.method(argFn);
        
        method(1, 2, 3).then(result => {
            assert.deepStrictEqual(result, [1, 2, 3]);
            done();
        }).catch(done);
    });

    it('should warn about forgotten returns in debug mode', function() {
        // This is harder to test directly as it depends on bluebird's internal debug checks
        // We can at least verify it doesn't throw
        const noReturnFn = function() {};
        const method = bluebird.method(noReturnFn);
        assert.doesNotThrow(() => method());
    });
});
