const assert = require('assert');
const sinon = require('sinon');
const path = require('path');
const drain = require('pull-stream/sinks/drain');
const { log } = require('/UT/dataset/pull-stream/sinks/log.js');

describe('log function', () => {
    let consoleLogStub;
    let fakeDrain;

    beforeEach(() => {
        consoleLogStub = sinon.stub(console, 'log');
        fakeDrain = sinon.stub(drain);
    });

    afterEach(() => {
        consoleLogStub.restore();
        sinon.restore();
    });

    it('should call drain with a function that logs data', () => {
        const data = 'test data';
        const logFunction = log();

        assert(consoleLogStub.notCalled);
        logFunction(data);

        assert(consoleLogStub.calledOnceWithExactly(data));
    });

    it('should propagate the done callback to drain', () => {
        const doneCallback = sinon.spy();
        fakeDrain.callsFake((fn, done) => {
            assert.strictEqual(done, doneCallback);
        });

        log(doneCallback);

        assert(fakeDrain.calledOnce);
    });

    it('should handle null data gracefully', () => {
        const logFunction = log();
        logFunction(null);

        assert(consoleLogStub.calledOnceWithExactly(null));
    });

    it('should handle empty string data', () => {
        const logFunction = log();
        logFunction('');

        assert(consoleLogStub.calledOnceWithExactly(''));
    });

    it('should handle undefined data gracefully', () => {
        const logFunction = log();
        logFunction(undefined);

        assert(consoleLogStub.calledOnceWithExactly(undefined));
    });

    it('should handle NaN data', () => {
        const logFunction = log();
        logFunction(NaN);

        assert(consoleLogStub.calledOnceWithExactly(NaN));
    });

    it('should handle numerical data', () => {
        const logFunction = log();
        logFunction(123);

        assert(consoleLogStub.calledOnceWithExactly(123));
    });

    it('should handle negative numbers', () => {
        const logFunction = log();
        logFunction(-123);

        assert(consoleLogStub.calledOnceWithExactly(-123));
    });

    it('should handle large numbers', () => {
        const logFunction = log();
        logFunction(Number.MAX_SAFE_INTEGER);

        assert(consoleLogStub.calledOnceWithExactly(Number.MAX_SAFE_INTEGER));
    });

    it('should handle small numbers', () => {
        const logFunction = log();
        logFunction(Number.MIN_SAFE_INTEGER);

        assert(consoleLogStub.calledOnceWithExactly(Number.MIN_SAFE_INTEGER));
    });

    it('should handle Infinity', () => {
        const logFunction = log();
        logFunction(Infinity);

        assert(consoleLogStub.calledOnceWithExactly(Infinity));
    });

    it('should handle -Infinity', () => {
        const logFunction = log();
        logFunction(-Infinity);

        assert(consoleLogStub.calledOnceWithExactly(-Infinity));
    });

    it('should handle objects', () => {
        const obj = { key: 'value' };
        const logFunction = log();
        logFunction(obj);

        assert(consoleLogStub.calledOnceWithExactly(obj));
    });

    it('should handle arrays', () => {
        const arr = [1, 2, 3];
        const logFunction = log();
        logFunction(arr);

        assert(consoleLogStub.calledOnceWithExactly(arr));
    });
});