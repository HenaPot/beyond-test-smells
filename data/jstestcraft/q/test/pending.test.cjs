const assert = require('assert');
const path = require('path');
const { pending } = require(path.resolve('/UT/dataset/q/spec/aplus-adapter.js'));
const Q = require('q'); // Assuming Q is used within the module

describe('pending function', function () {
    it('should return an object with promise, fulfill, and reject methods', function () {
        const deferredObject = pending();
        assert.ok(deferredObject);
        assert.ok(deferredObject.promise);
        assert.strictEqual(typeof deferredObject.fulfill, 'function');
        assert.strictEqual(typeof deferredObject.reject, 'function');
    });

    it('should fulfill the promise when fulfill is called', async function () {
        const deferredObject = pending();
        deferredObject.fulfill('success');

        const result = await deferredObject.promise;
        assert.strictEqual(result, 'success');
    });

    it('should reject the promise when reject is called', async function () {
        const deferredObject = pending();
        deferredObject.reject(new Error('failure'));

        try {
            await deferredObject.promise;
            assert.fail('Promise should have been rejected');
        } catch (error) {
            assert.strictEqual(error.message, 'failure');
        }
    });

    it('should handle promises resolved with undefined', async function () {
        const deferredObject = pending();
        deferredObject.fulfill(undefined);

        const result = await deferredObject.promise;
        assert.strictEqual(result, undefined);
    });

    it('should handle promises rejected with undefined', async function () {
        const deferredObject = pending();
        deferredObject.reject();

        try {
            await deferredObject.promise;
            assert.fail('Promise should have been rejected');
        } catch (error) {
            assert.strictEqual(error, undefined);
        }
    });

    it('should handle promises fulfilled with null', async function () {
        const deferredObject = pending();
        deferredObject.fulfill(null);

        const result = await deferredObject.promise;
        assert.strictEqual(result, null);
    });

    it('should handle promises rejected with null', async function () {
        const deferredObject = pending();
        deferredObject.reject(null);

        try {
            await deferredObject.promise;
            assert.fail('Promise should have been rejected');
        } catch (error) {
            assert.strictEqual(error, null);
        }
    });

    it('should handle promises fulfilled with a complex object', async function () {
        const complexObject = { key: 'value', nested: { number: 42 } };
        const deferredObject = pending();
        deferredObject.fulfill(complexObject);

        const result = await deferredObject.promise;
        assert.deepStrictEqual(result, complexObject);
    });

    it('should handle promises rejected with a complex object', async function () {
        const complexObject = { error: 'complex', details: { code: 500 } };
        const deferredObject = pending();
        deferredObject.reject(complexObject);

        try {
            await deferredObject.promise;
            assert.fail('Promise should have been rejected');
        } catch (error) {
            assert.deepStrictEqual(error, complexObject);
        }
    });

    it('should not fail when calling fulfill multiple times', async function () {
        const deferredObject = pending();
        deferredObject.fulfill('first');
        deferredObject.fulfill('second');

        const result = await deferredObject.promise;
        assert.strictEqual(result, 'first');
    });

    it('should not fail when calling reject multiple times', async function () {
        const deferredObject = pending();
        deferredObject.reject(new Error('first'));
        deferredObject.reject(new Error('second'));

        try {
            await deferredObject.promise;
            assert.fail('Promise should have been rejected');
        } catch (error) {
            assert.strictEqual(error.message, 'first');
        }
    });

    it('should handle promise chaining correctly', async function () {
        const deferredObject = pending();
        const promise = deferredObject.promise
            .then(value => `${value} processed`)
            .catch(error => `Caught: ${error.message}`);

        deferredObject.fulfill('test');

        const result = await promise;
        assert.strictEqual(result, 'test processed');
    });

    it('should handle promise rejection chaining correctly', async function () {
        const deferredObject = pending();
        const promise = deferredObject.promise
            .then(value => `${value} processed`)
            .catch(error => `Caught: ${error.message}`);

        deferredObject.reject(new Error('test error'));

        const result = await promise;
        assert.strictEqual(result, 'Caught: test error');
    });
});