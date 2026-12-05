const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.prototype.nodeify', function() {
    it('should do nothing when no callback is provided', function() {
        const promise = bluebird.resolve('value');
        const result = promise.nodeify();
        assert.strictEqual(result, promise);
    });

    it('should call callback with (null, value) on fulfillment', function(done) {
        const value = 'test value';
        bluebird.resolve(value).nodeify((err, result) => {
            assert.strictEqual(err, null);
            assert.strictEqual(result, value);
            done();
        });
    });

    it('should call callback with (error) on rejection', function(done) {
        const error = new Error('test error');
        bluebird.reject(error).nodeify((err) => {
            assert.strictEqual(err, error);
            done();
        });
    });

    it('should spread array results when options.spread is true', function(done) {
        const values = [1, 2, 3];
        bluebird.resolve(values).nodeify((err, a, b, c) => {
            assert.strictEqual(err, null);
            assert.strictEqual(a, 1);
            assert.strictEqual(b, 2);
            assert.strictEqual(c, 3);
            done();
        }, {spread: true});
    });

    it('should not spread results by default', function(done) {
        const values = [1, 2, 3];
        bluebird.resolve(values).nodeify((err, result) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(result, values);
            done();
        });
    });

    it('should return the original promise for chaining', function() {
        const promise = bluebird.resolve('value');
        const result = promise.nodeify(() => {});
        assert.strictEqual(result, promise);
    });

    it('should handle multiple callbacks', function(done) {
        let callCount = 0;
        const callback = () => {
            if (++callCount === 2) done();
        };
        const promise = bluebird.resolve('value');
        promise.nodeify(callback);
        promise.nodeify(callback);
    });

    it('should handle callback throwing error', function(done) {
        const error = new Error('callback error');
        const promise = bluebird.resolve('value');
        
        process.once('uncaughtException', (err) => {
            assert.strictEqual(err, error);
            done();
        });

        promise.nodeify(() => {
            throw error;
        });
    });

    it('should ignore non-function callbacks', function() {
        const promise = bluebird.resolve('value');
        const result = promise.nodeify('not a function');
        assert.strictEqual(result, promise);
    });
});
