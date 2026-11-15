// File path: /UT/dataset/mindjs/test/utils/inject.utils.test.js

const assert = require('assert');
const { injectOneAsync } = require('/UT/dataset/mindjs/packages/common/src/utils/inject.utils.js');
const sinon = require('sinon');

describe('injectOneAsync', function() {
    let injectOneSyncStub;

    beforeEach(() => {
        injectOneSyncStub = sinon.stub();
    });

    afterEach(() => {
        sinon.restore();
    });

    it('should return result from injectOneSync when it resolves', async function() {
        const expectedValue = 'resolvedValue';
        injectOneSyncStub.returns(expectedValue);
        
        const result = await injectOneAsync(injectOneSyncStub, 'someToken');
        assert.strictEqual(result, expectedValue);
    });

    it('should handle undefined token gracefully', async function() {
        const expectedValue = 'resolvedValue';
        injectOneSyncStub.returns(expectedValue);
        
        const result = await injectOneAsync(injectOneSyncStub, undefined);
        assert.strictEqual(result, expectedValue);
    });

    it('should handle null token gracefully', async function() {
        const expectedValue = 'resolvedValue';
        injectOneSyncStub.returns(expectedValue);
        
        const result = await injectOneAsync(injectOneSyncStub, null);
        assert.strictEqual(result, expectedValue);
    });

    it('should use notFoundValue if token is not found', async function() {
        const notFoundValue = 'defaultValue';
        injectOneSyncStub.returns(notFoundValue);
        
        const result = await injectOneAsync(injectOneSyncStub, 'nonExistentToken', notFoundValue);
        assert.strictEqual(result, notFoundValue);
    });

    it('should handle injector throwing an error', async function() {
        const error = new Error('Injection error');
        injectOneSyncStub.throws(error);

        try {
            await injectOneAsync(injectOneSyncStub, 'someToken');
            assert.fail('Expected error to be thrown');
        } catch (err) {
            assert.strictEqual(err, error);
        }
    });

    it('should handle injector returning a promise that rejects', async function() {
        const error = new Error('Rejection error');
        injectOneSyncStub.returns(Promise.reject(error));

        try {
            await injectOneAsync(injectOneSyncStub, 'someToken');
            assert.fail('Expected promise to reject');
        } catch (err) {
            assert.strictEqual(err, error);
        }
    });

    it('should handle injector returning a promise that resolves to notFoundValue', async function() {
        const notFoundValue = 'notFoundValue';
        injectOneSyncStub.returns(Promise.resolve(notFoundValue));

        const result = await injectOneAsync(injectOneSyncStub, 'someToken', notFoundValue);
        assert.strictEqual(result, notFoundValue);
    });

    it('should verify behavior with integer token', async function() {
        const expectedValue = 'resolvedValue';
        injectOneSyncStub.returns(expectedValue);

        const result = await injectOneAsync(injectOneSyncStub, 123);
        assert.strictEqual(result, expectedValue);
    });

    it('should verify behavior with object token', async function() {
        const expectedValue = 'resolvedValue';
        injectOneSyncStub.returns(expectedValue);

        const result = await injectOneAsync(injectOneSyncStub, { key: 'value' });
        assert.strictEqual(result, expectedValue);
    });

    it('should verify behavior with function token', async function() {
        const expectedValue = 'resolvedValue';
        injectOneSyncStub.returns(expectedValue);
        
        const result = await injectOneAsync(injectOneSyncStub, () => {});
        assert.strictEqual(result, expectedValue);
    });

    it('should handle injector returning a promise with large data', async function() {
        const largeData = 'a'.repeat(10**6); // 1 million 'a' characters
        injectOneSyncStub.returns(largeData);

        const result = await injectOneAsync(injectOneSyncStub, 'largeDataToken');
        assert.strictEqual(result, largeData);
    });

    it('should handle injector returning a promise with NaN', async function() {
        injectOneSyncStub.returns(NaN);

        const result = await injectOneAsync(injectOneSyncStub, 'NaNToken');
        assert.ok(Number.isNaN(result));
    });
});