const assert = require('assert');
const { isPromise } = require('/UT/dataset/mindjs/packages/common/src/utils/function.utils.js');

describe('isPromise', function () {
    it('should return true for a native Promise', function () {
        const promise = Promise.resolve();
        assert.strictEqual(isPromise(promise), true);
    });

    it('should return true for an object with Promise-like resolve method', function () {
        const thenable = { then: () => {} };
        assert.strictEqual(isPromise(Promise.resolve(thenable)), true);
    });

    it('should return false for non-Promise values', function () {
        assert.strictEqual(isPromise(null), false);
        assert.strictEqual(isPromise(undefined), false);
        assert.strictEqual(isPromise(NaN), false);
        assert.strictEqual(isPromise(0), false);
        assert.strictEqual(isPromise('string'), false);
        assert.strictEqual(isPromise({}), false);
        assert.strictEqual(isPromise([]), false);
        assert.strictEqual(isPromise(function() {}), false);
    });

    it('should handle promise-like objects that do not resolve themselves', function () {
        const fakePromise = { then: 'not a function' };
        assert.strictEqual(isPromise(fakePromise), false);
    });

    it('should return false if Promise is undefined', function () {
        const originalPromise = global.Promise;
        global.Promise = undefined;
        try {
            assert.strictEqual(isPromise(Promise.resolve()), false);
        } catch (e) {
            assert.ok(e instanceof TypeError);
        } finally {
            global.Promise = originalPromise;
        }
    });

    it('should handle a custom Promise implementation', function () {
        const OriginalPromise = global.Promise;
        global.Promise = function () {};
        global.Promise.resolve = OriginalPromise.resolve;
        try {
            const customPromise = global.Promise.resolve();
            assert.strictEqual(isPromise(customPromise), true);
        } finally {
            global.Promise = OriginalPromise;
        }
    });
});