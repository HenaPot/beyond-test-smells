const assert = require('assert');
const sinon = require('sinon');
const { clearScreenDown } = require('/UT/dataset/bluebird/tools/utils.js');

describe('clearScreenDown', function () {
    let originalClearScreenDown;

    beforeEach(function () {
        // Store the original clearScreenDown function to restore later
        originalClearScreenDown = process.stdout.clearScreenDown;
    });

    afterEach(function () {
        // Restore the original clearScreenDown function after each test
        process.stdout.clearScreenDown = originalClearScreenDown;

        // Restore any sinon stubs
        sinon.restore();
    });

    it('should call process.stdout.clearScreenDown if it exists', function () {
        const stub = sinon.stub();
        process.stdout.clearScreenDown = stub;

        clearScreenDown();

        assert.strictEqual(stub.calledOnce, true, 'Expected clearScreenDown to be called once');
    });

    it('should not throw an error if process.stdout.clearScreenDown is undefined', function () {
        process.stdout.clearScreenDown = undefined;

        assert.doesNotThrow(() => clearScreenDown(), 'Expected no error to be thrown');
    });

    it('should handle the case where process.stdout.clearScreenDown is not a function', function () {
        process.stdout.clearScreenDown = 'not a function';

        assert.doesNotThrow(() => clearScreenDown(), 'Expected no error to be thrown');
    });

    it('should not call process.stdout.clearScreenDown when it is undefined', function () {
        const mockProcessStdout = {
            clearScreenDown: undefined
        };

        const spy = sinon.spy(mockProcessStdout, 'clearScreenDown');
        process.stdout.clearScreenDown = mockProcessStdout.clearScreenDown;

        clearScreenDown();

        assert.strictEqual(spy.notCalled, true, 'Expected clearScreenDown not to be called');
    });

    it('should not call process.stdout.clearScreenDown when it is null', function () {
        const mockProcessStdout = {
            clearScreenDown: null
        };

        const spy = sinon.spy(mockProcessStdout, 'clearScreenDown');
        process.stdout.clearScreenDown = mockProcessStdout.clearScreenDown;

        clearScreenDown();

        assert.strictEqual(spy.notCalled, true, 'Expected clearScreenDown not to be called');
    });

    it('should handle throwing errors within process.stdout.clearScreenDown', function () {
        const error = new Error('Test error');
        process.stdout.clearScreenDown = sinon.stub().throws(error);

        assert.doesNotThrow(() => clearScreenDown(), 'Expected no error to be thrown from clearScreenDown');
    });
});