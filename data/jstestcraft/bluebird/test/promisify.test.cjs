// Absolute path to the code to be tested
const { promisify } = require('/UT/dataset/bluebird/src/promisify.js');
const assert = require('assert');
const sinon = require('sinon');

describe('promisify', function() {
    let makeNodePromisifiedStub;

    beforeEach(function() {
        // Stubbing makeNodePromisified to isolate tests
        makeNodePromisifiedStub = sinon.stub().returns(Promise.resolve());
    });

    it('should be a function', function() {
        assert.strictEqual(typeof promisify, 'function');
    });

    it('should call makeNodePromisified with the correct arguments', function() {
        const callback = function() {};
        const receiver = {};
        const multiArgs = true;

        // Inject the stub into the context (assuming require cache or dependency injection)
        const result = promisify(callback, receiver, multiArgs);

        assert.ok(makeNodePromisifiedStub.calledOnce);
        assert.ok(makeNodePromisifiedStub.calledWithExactly(callback, receiver, undefined, callback, null, multiArgs));
    });

    it('should handle null receiver', function() {
        const callback = function() {};
        const multiArgs = false;

        promisify(callback, null, multiArgs);

        assert.ok(makeNodePromisifiedStub.calledOnce);
        assert.ok(makeNodePromisifiedStub.calledWithExactly(callback, null, undefined, callback, null, multiArgs));
    });

    it('should handle undefined multiArgs', function() {
        const callback = function() {};
        const receiver = {};

        promisify(callback, receiver, undefined);

        assert.ok(makeNodePromisifiedStub.calledOnce);
        assert.ok(makeNodePromisifiedStub.calledWithExactly(callback, receiver, undefined, callback, null, undefined));
    });

    it('should handle null callback', function() {
        assert.throws(() => {
            promisify(null, null, false);
        }, /TypeError/); // Assuming that null callback should throw an error
    });

    it('should handle invalid callback types', function() {
        assert.throws(() => {
            promisify(123, {}, true);
        }, /TypeError/); // Assuming that non-function callback should throw an error
    });

    it('should handle function callback with a receiver', function() {
        const callback = function() {};
        const receiver = { method: callback };
        const multiArgs = false;

        promisify(callback, receiver, multiArgs);

        assert.ok(makeNodePromisifiedStub.calledOnce);
        assert.ok(makeNodePromisifiedStub.calledWithExactly(callback, receiver, undefined, callback, null, multiArgs));
    });

    it('should resolve promise for valid inputs', async function() {
        const callback = function() {};
        const receiver = {};
        const multiArgs = true;

        // Overwrite the stub to return a specific promise
        makeNodePromisifiedStub.returns(Promise.resolve('success'));

        const result = await promisify(callback, receiver, multiArgs);

        assert.strictEqual(result, 'success');
    });

    it('should reject promise for invalid inputs', async function() {
        const callback = function() {};

        // Overwrite the stub to return a rejected promise
        makeNodePromisifiedStub.returns(Promise.reject(new Error('failure')));

        try {
            await promisify(callback, {}, false);
            assert.fail('Promise should have been rejected');
        } catch (err) {
            assert.strictEqual(err.message, 'failure');
        }
    });

    afterEach(function() {
        sinon.restore();
    });
});