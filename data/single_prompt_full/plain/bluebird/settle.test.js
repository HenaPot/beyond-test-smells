const bluebird = require('bluebird');
const assert = require('assert');
const sinon = require('sinon');

describe('bluebird.settle', function() {
    let debugStub;

    before(function() {
        // Stub the debug.deprecated method to track calls
        debugStub = sinon.stub(bluebird.getNewLibraryCopy().debug, 'deprecated');
    });

    after(function() {
        debugStub.restore();
    });

    it('should call debug.deprecated with correct arguments', function() {
        const promises = [];
        bluebird.settle(promises);
        
        assert(debugStub.calledOnce);
        assert(debugStub.calledWith('.settle()', '.reflect()'));
    });

    it('should return a promise that resolves with settled results for fulfilled promises', function() {
        const fulfilledPromise = bluebird.resolve('success');
        return bluebird.settle([fulfilledPromise])
            .then(function(results) {
                assert.strictEqual(results.length, 1);
                assert.strictEqual(results[0].isFulfilled(), true);
                assert.strictEqual(results[0].value(), 'success');
            });
    });

    it('should return a promise that resolves with settled results for rejected promises', function() {
        const rejectedPromise = bluebird.reject(new Error('failure'));
        return bluebird.settle([rejectedPromise])
            .then(function(results) {
                assert.strictEqual(results.length, 1);
                assert.strictEqual(results[0].isRejected(), true);
                assert.strictEqual(results[0].reason().message, 'failure');
            });
    });

    it('should work with mixed fulfilled and rejected promises', function() {
        const fulfilledPromise = bluebird.resolve('success');
        const rejectedPromise = bluebird.reject(new Error('failure'));
        return bluebird.settle([fulfilledPromise, rejectedPromise])
            .then(function(results) {
                assert.strictEqual(results.length, 2);
                
                assert.strictEqual(results[0].isFulfilled(), true);
                assert.strictEqual(results[0].value(), 'success');
                
                assert.strictEqual(results[1].isRejected(), true);
                assert.strictEqual(results[1].reason().message, 'failure');
            });
    });

    it('should work with an empty array of promises', function() {
        return bluebird.settle([])
            .then(function(results) {
                assert.strictEqual(results.length, 0);
            });
    });
});
