const assert = require('assert');
const sinon = require('sinon');
const { cursorTo } = require('/UT/dataset/bluebird/tools/utils.js');

describe('cursorTo', function () {
    let cursorToStub;

    beforeEach(function () {
        // Stub process.stdout.cursorTo to avoid side effects
        cursorToStub = sinon.stub(process.stdout, 'cursorTo');
    });

    afterEach(function () {
        // Restore the original method
        cursorToStub.restore();
    });

    it('should call process.stdout.cursorTo with correct arguments', function () {
        cursorTo(10, 5);
        assert.strictEqual(cursorToStub.calledOnce, true);
        assert.strictEqual(cursorToStub.calledWith(10, 5), true);
    });

    it('should not throw an error if process.stdout.cursorTo is not available', function () {
        cursorToStub.restore(); // Restoring the stub to simulate absence
        const originalCursorTo = process.stdout.cursorTo;
        delete process.stdout.cursorTo;

        assert.doesNotThrow(() => cursorTo(0, 0));

        // Restore original cursorTo after test
        process.stdout.cursorTo = originalCursorTo;
    });

    it('should not call process.stdout.cursorTo if x and y are undefined', function () {
        cursorTo(undefined, undefined);
        assert.strictEqual(cursorToStub.notCalled, true);
    });

    it('should handle boundary values correctly', function () {
        cursorTo(0, 0);
        assert.strictEqual(cursorToStub.calledWith(0, 0), true);

        cursorTo(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER);
        assert.strictEqual(cursorToStub.calledWith(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER), true);

        cursorTo(-1, -1);
        assert.strictEqual(cursorToStub.calledWith(-1, -1), true);

        cursorTo(Infinity, Infinity);
        assert.strictEqual(cursorToStub.calledWith(Infinity, Infinity), true);
    });

    it('should handle invalid inputs gracefully', function () {
        cursorTo('a', 'b');
        assert.strictEqual(cursorToStub.calledWith('a', 'b'), true);

        cursorTo(NaN, NaN);
        assert.strictEqual(cursorToStub.calledWith(NaN, NaN), true);

        cursorTo(null, null);
        assert.strictEqual(cursorToStub.calledWith(null, null), true);
    });

    it('should handle scenarios with mixed valid and invalid inputs', function () {
        cursorTo(10, 'b');
        assert.strictEqual(cursorToStub.calledWith(10, 'b'), true);

        cursorTo('a', 5);
        assert.strictEqual(cursorToStub.calledWith('a', 5), true);
    });

    it('should not call process.stdout.cursorTo if process.stdout.cursorTo is falsy', function () {
        cursorToStub.restore(); // Restoring the stub to simulate absence
        process.stdout.cursorTo = null;

        cursorTo(10, 5);
        assert.strictEqual(cursorToStub.called, false);

        // Restore original method after test
        process.stdout.cursorTo = cursorToStub;
    });
});