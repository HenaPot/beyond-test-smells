// test/inject.utils.test.js
const assert = require('assert');
const path = require('path');
const { injectAsync } = require('/UT/dataset/mindjs/packages/common/src/utils/inject.utils.js');
const { injectSync } = require('/UT/dataset/mindjs/packages/common/src/utils/inject.utils.js');
const sinon = require('sinon');

describe('injectAsync', function () {
    let injector;

    beforeEach(() => {
        // Setting up a basic injector mock
        injector = {
            get: sinon.stub()
        };
    });

    it('should return the result of injectSync', async function () {
        const token = 'someToken';
        const expectedValue = 'expectedValue';

        // Mocking injectSync function
        sinon.stub(injectSync).callsFake(() => expectedValue);
        
        const result = await injectAsync(injector, token);

        assert.strictEqual(result, expectedValue);
        assert(injectSync.calledOnceWith(injector, token, undefined));

        // Restore the original function
        injectSync.restore();
    });

    it('should handle the notFoundValue parameter correctly', async function () {
        const token = 'someOtherToken';
        const notFoundValue = 'notFoundValue';

        // Mocking injectSync function
        sinon.stub(injectSync).callsFake(() => notFoundValue);
        
        const result = await injectAsync(injector, token, notFoundValue);

        assert.strictEqual(result, notFoundValue);
        assert(injectSync.calledOnceWith(injector, token, notFoundValue));

        // Restore the original function
        injectSync.restore();
    });

    it('should handle the case when injectSync throws an error', async function () {
        const token = 'errorToken';
        const errorMessage = 'Injection error';

        // Mocking injectSync to throw an error
        sinon.stub(injectSync).throws(new Error(errorMessage));

        try {
            await injectAsync(injector, token);
            assert.fail('Expected an error to be thrown');
        } catch (err) {
            assert.strictEqual(err.message, errorMessage);
        } finally {
            // Restore the original function
            injectSync.restore();
        }
    });

    it('should handle null and undefined tokens', async function () {
        // Mocking injectSync function
        sinon.stub(injectSync).callsFake(() => null);

        const nullTokenResult = await injectAsync(injector, null);
        assert.strictEqual(nullTokenResult, null);
        
        const undefinedTokenResult = await injectAsync(injector, undefined);
        assert.strictEqual(undefinedTokenResult, null);

        // Restore the original function
        injectSync.restore();
    });

    it('should handle large and complex tokens', async function () {
        const largeToken = 'a'.repeat(10000);
        const expectedValue = 'largeTokenValue';

        // Mocking injectSync function
        sinon.stub(injectSync).callsFake(() => expectedValue);

        const result = await injectAsync(injector, largeToken);
        assert.strictEqual(result, expectedValue);

        // Restore the original function
        injectSync.restore();
    });

    afterEach(() => {
        // Cleanup if necessary
    });
});