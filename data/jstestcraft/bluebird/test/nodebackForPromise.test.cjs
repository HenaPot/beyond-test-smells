const assert = require('assert');
const path = require('path');
const nodebackForPromise = require('/UT/dataset/bluebird/src/nodeback.js');

// Mock Objects
class MockPromise {
    constructor() {
        this.isFulfilled = false;
        this.isRejected = false;
        this.resolvedValue = null;
        this.rejectedValue = null;
    }
    _fulfill(value) {
        this.isFulfilled = true;
        this.resolvedValue = value;
    }
    _reject(value) {
        this.isRejected = true;
        this.rejectedValue = value;
    }
    _attachExtraTrace(err) {
        // Mock implementation to attach trace
    }
}

function wrapAsOperationalError(err) {
    return {
        operationalError: true,
        originalError: err
    };
}

function maybeWrapAsError(err) {
    return err;
}

function INLINE_SLICE(target, source, start) {
    for (let i = start; i < source.length; i++) {
        target.push(source[i]);
    }
}

describe('nodebackForPromise', () => {

    it('should fulfill the promise with a single value when there is no error and multiArgs is false', () => {
        const promise = new MockPromise();
        const callback = nodebackForPromise(promise, false);
        callback(null, 'testValue');
        assert.strictEqual(promise.isFulfilled, true);
        assert.strictEqual(promise.resolvedValue, 'testValue');
    });

    it('should fulfill the promise with multiple arguments as an array when multiArgs is true', () => {
        const promise = new MockPromise();
        const callback = nodebackForPromise(promise, true);
        callback(null, 'value1', 'value2', 'value3');
        assert.strictEqual(promise.isFulfilled, true);
        assert.deepStrictEqual(promise.resolvedValue, ['value1', 'value2', 'value3']);
    });

    it('should reject the promise with wrapped error when an error occurs', () => {
        const promise = new MockPromise();
        const callback = nodebackForPromise(promise, false);
        const error = new Error('Test error');
        callback(error);
        assert.strictEqual(promise.isRejected, true);
        assert.strictEqual(promise.rejectedValue.operationalError, true);
        assert.strictEqual(promise.rejectedValue.originalError, error);
    });

    it('should do nothing if the promise is already resolved or rejected', () => {
        const promise = new MockPromise();
        const callback = nodebackForPromise(promise, false);
        promise._fulfill('already resolved');
        callback(null, 'new value');
        assert.strictEqual(promise.resolvedValue, 'already resolved'); // The original resolved value remains
    });

    it('should handle undefined error properly without throwing', () => {
        const promise = new MockPromise();
        const callback = nodebackForPromise(promise, false);
        callback(undefined, 'testValue');
        assert.strictEqual(promise.isFulfilled, true);
        assert.strictEqual(promise.resolvedValue, 'testValue');
    });

    it('should handle null error properly without throwing', () => {
        const promise = new MockPromise();
        const callback = nodebackForPromise(promise, false);
        callback(null, 'testValue');
        assert.strictEqual(promise.isFulfilled, true);
        assert.strictEqual(promise.resolvedValue, 'testValue');
    });

    it('should not fulfill or reject when promise is set to null', () => {
        const promise = new MockPromise();
        let callback = nodebackForPromise(promise, false);
        callback = null;
        assert.strictEqual(promise.isFulfilled, false);
        assert.strictEqual(promise.isRejected, false);
    });

    it('should handle no arguments gracefully', () => {
        const promise = new MockPromise();
        const callback = nodebackForPromise(promise, false);
        assert.doesNotThrow(() => {
            callback();
        });
        assert.strictEqual(promise.isFulfilled, false);
        assert.strictEqual(promise.isRejected, false);
    });

    it('should handle an excessive number of arguments without error', () => {
        const promise = new MockPromise();
        const callback = nodebackForPromise(promise, true);
        assert.doesNotThrow(() => {
            callback(null, 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j');
        });
        assert.strictEqual(promise.isFulfilled, true);
        assert.deepStrictEqual(promise.resolvedValue, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']);
    });

});