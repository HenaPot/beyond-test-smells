const assert = require('assert');
const bluebird = require('bluebird');

describe('bluebird.prototype.nodeify', function() {
    it('should call nodeback with success value when promise resolves', function(done) {
        const expectedValue = 'success value';
        const promise = bluebird.resolve(expectedValue);

        promise.nodeify((err, value) => {
            assert.strictEqual(err, null);
            assert.strictEqual(value, expectedValue);
            done();
        });
    });

    it('should call nodeback with error when promise rejects', function(done) {
        const expectedError = new Error('rejected');
        const promise = bluebird.reject(expectedError);

        promise.nodeify((err, value) => {
            assert.strictEqual(err, expectedError);
            assert.strictEqual(value, undefined);
            done();
        });
    });

    it('should not call nodeback when none provided', function() {
        const promise = bluebird.resolve('value');
        // Should not throw
        promise.nodeify();
    });

    it('should support spread option for multiple success values', function(done) {
        const expectedValues = [1, 2, 3];
        const promise = bluebird.resolve(expectedValues);

        promise.nodeify((err, ...values) => {
            assert.strictEqual(err, null);
            assert.deepStrictEqual(values, expectedValues);
            done();
        }, { spread: true });
    });

    it('should return the promise instance for chaining', function() {
        const promise = bluebird.resolve('value');
        const result = promise.nodeify(() => {});
        assert.strictEqual(result, promise);
    });

    it('should handle non-function nodeback argument gracefully', function() {
        const promise = bluebird.resolve('value');
        // Should not throw with non-function argument
        promise.nodeify(null);
        promise.nodeify({});
        promise.nodeify('not a function');
    });
});
