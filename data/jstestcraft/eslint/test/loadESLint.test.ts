const assert = require('assert');
const sinon = require('sinon');
const path = require('path');

// Import the function to be tested
const { ESLint, LegacyESLint, loadESLint, shouldUseFlatConfig } = require(path.resolve('/UT/dataset/eslint/lib/api.js'));

describe('loadESLint Function', function() {
    let shouldUseFlatConfigStub;

    beforeEach(function() {
        // Stub the shouldUseFlatConfig function
        shouldUseFlatConfigStub = sinon.stub().resolves(false);
    });

    afterEach(function() {
        // Restore the stub after each test
        sinon.restore();
    });

    it('should return ESLint when useFlatConfig is true', async function() {
        const result = await loadESLint({ useFlatConfig: true });
        assert.strictEqual(result, ESLint);
    });

    it('should return LegacyESLint when useFlatConfig is false', async function() {
        const result = await loadESLint({ useFlatConfig: false });
        assert.strictEqual(result, LegacyESLint);
    });

    it('should use shouldUseFlatConfig when useFlatConfig is undefined', async function() {
        shouldUseFlatConfigStub.resolves(true);
        sinon.replace(shouldUseFlatConfig, 'shouldUseFlatConfig', shouldUseFlatConfigStub);

        const result = await loadESLint();
        assert.strictEqual(result, ESLint);
        assert.ok(shouldUseFlatConfigStub.calledOnce);
    });

    it('should return LegacyESLint when useFlatConfig is undefined and shouldUseFlatConfig returns false', async function() {
        shouldUseFlatConfigStub.resolves(false);
        sinon.replace(shouldUseFlatConfig, 'shouldUseFlatConfig', shouldUseFlatConfigStub);

        const result = await loadESLint();
        assert.strictEqual(result, LegacyESLint);
        assert.ok(shouldUseFlatConfigStub.calledOnce);
    });

    it('should ignore additional options provided in the input', async function() {
        const result = await loadESLint({ useFlatConfig: true, extraOption: 123 });
        assert.strictEqual(result, ESLint);
    });

    it('should handle invalid input types gracefully', async function() {
        const result = await loadESLint({ useFlatConfig: 'invalid_type' });
        assert.strictEqual(result, LegacyESLint);
    });

    it('should throw an error if shouldUseFlatConfig throws an error', async function() {
        shouldUseFlatConfigStub.rejects(new Error('Unexpected Error'));
        sinon.replace(shouldUseFlatConfig, 'shouldUseFlatConfig', shouldUseFlatConfigStub);

        await assert.rejects(async () => {
            await loadESLint();
        }, {
            name: 'Error',
            message: 'Unexpected Error'
        });
    });

});