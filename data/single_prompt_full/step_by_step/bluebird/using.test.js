const bluebird = require('bluebird');
const assert = require('assert');
const Promise = bluebird;

describe('bluebird.using', function() {
    // Helper disposer for testing
    class TestDisposer {
        constructor(value) {
            this.value = value;
            this.disposed = false;
        }
        
        dispose() {
            this.disposed = true;
            return Promise.resolve();
        }
        
        promise() {
            return Promise.resolve(this.value);
        }
    }

    it('should work with multiple resources', function() {
        const res1 = Promise.resolve(1);
        const res2 = Promise.resolve(2);
        
        return Promise.using(res1, res2, function(a, b) {
            assert.strictEqual(a, 1);
            assert.strictEqual(b, 2);
            return 'done';
        }).then(function(result) {
            assert.strictEqual(result, 'done');
        });
    });

    it('should work with array input', function() {
        const res1 = Promise.resolve(1);
        const res2 = Promise.resolve(2);
        
        return Promise.using([res1, res2], function(arr) {
            assert.deepStrictEqual(arr, [1, 2]);
            return 'done';
        }).then(function(result) {
            assert.strictEqual(result, 'done');
        });
    });

    it('should reject when last argument is not a function', function() {
        return Promise.using(Promise.resolve(), 'not a function')
            .then(() => assert.fail('should not resolve'),
                  err => assert.match(err.message, /expecting a function/));
    });

    it('should reject with too few arguments', function() {
        return Promise.using(Promise.resolve())
            .then(() => assert.fail('should not resolve'),
                  err => assert.match(err.message, /must pass at least 2 arguments/));
    });

    it('should properly dispose resources', function() {
        const disposer1 = new TestDisposer(1);
        const disposer2 = new TestDisposer(2);
        
        return Promise.using(disposer1, disposer2, function(a, b) {
            assert.strictEqual(a, 1);
            assert.strictEqual(b, 2);
            return 'done';
        }).then(function(result) {
            assert.strictEqual(result, 'done');
            assert.strictEqual(disposer1.disposed, true);
            assert.strictEqual(disposer2.disposed, true);
        });
    });

    it('should dispose resources even when handler fails', function() {
        const disposer = new TestDisposer(1);
        const error = new Error('handler failed');
        
        return Promise.using(disposer, function() {
            throw error;
        }).then(() => assert.fail('should not resolve'),
               (err) => {
                  assert.strictEqual(err, error);
                  assert.strictEqual(disposer.disposed, true);
               });
    });

    it('should handle mixed disposer and non-disposer resources', function() {
        const disposer = new TestDisposer(1);
        const plainRes = Promise.resolve(2);
        
        return Promise.using(disposer, plainRes, function(a, b) {
            assert.strictEqual(a, 1);
            assert.strictEqual(b, 2);
            return 'done';
        }).then(function(result) {
            assert.strictEqual(result, 'done');
            assert.strictEqual(disposer.disposed, true);
        });
    });

    it('should reject if any resource rejects', function() {
        const goodRes = Promise.resolve(1);
        const badRes = Promise.reject(new Error('resource failed'));
        
        return Promise.using(goodRes, badRes, function() {
            assert.fail('should not be called');
        }).then(() => assert.fail('should not resolve'),
               err => assert.strictEqual(err.message, 'resource failed'));
    });
});
