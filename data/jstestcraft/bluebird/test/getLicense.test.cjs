const assert = require('assert');
const path = require('path');
const fs = require('fs/promises');
const sinon = require('sinon');

// Mocking the module exports
const utils = require('/UT/dataset/bluebird/tools/utils.js');
let { getLicense } = utils;

// Let's set up a mock environment for testing
describe('getLicense', function () {
    let sandbox;
    let licenseStub;
    let licenseFilePath;

    beforeEach(function () {
        sandbox = sinon.createSandbox();

        // Assume license is a global variable in the context of the function
        global.license = null;

        // Mock fs.readFileAsync
        licenseStub = sandbox.stub(fs, 'readFile')
            .resolves('Mock License Content');

        // Define the path for the LICENSE file
        licenseFilePath = path.join(__dirname, '..', 'LICENSE');
    });

    afterEach(function () {
        sandbox.restore();
        global.license = null;
    });

    it('should return the cached license if already set', async function () {
        global.license = Promise.resolve('Cached License');
        const result = await getLicense();
        assert.strictEqual(result, 'Cached License');
    });

    it('should read the LICENSE file and format it', async function () {
        const expectedLicense = `/* @preserve\n * Mock License Content\n */\n`;

        const result = await getLicense();
        assert.strictEqual(result, expectedLicense);
        assert(licenseStub.calledOnceWith(licenseFilePath, 'utf8'));
    });

    it('should only read the LICENSE file once and cache the result', async function () {
        await getLicense();
        const secondResult = await getLicense();

        const expectedLicense = `/* @preserve\n * Mock License Content\n */\n`;

        assert.strictEqual(secondResult, expectedLicense);
        assert(licenseStub.calledOnce, 'License file should only be read once');
    });

    it('should handle errors when reading the LICENSE file', async function () {
        // Simulate an error when reading the file
        licenseStub.rejects(new Error('File not found'));

        try {
            await getLicense();
            assert.fail('Expected error was not thrown');
        } catch (err) {
            assert.strictEqual(err.message, 'File not found');
        }
    });

    it('should handle empty LICENSE file correctly', async function () {
        licenseStub.resolves('');

        const expectedLicense = '/* @preserve\n\n */\n';

        const result = await getLicense();
        assert.strictEqual(result, expectedLicense);
    });

    it('should handle a LICENSE file with multiple lines', async function () {
        const multilineLicenseContent = 'Line 1\nLine 2\nLine 3';
        licenseStub.resolves(multilineLicenseContent);

        const expectedLicense = `/* @preserve\n * Line 1\n * Line 2\n * Line 3\n */\n`;

        const result = await getLicense();
        assert.strictEqual(result, expectedLicense);
    });

    it('should handle large LICENSE file', async function () {
        const largeLicenseContent = 'A'.repeat(10000);
        licenseStub.resolves(largeLicenseContent);

        const result = await getLicense();
        const expectedLicense = `/* @preserve\n * ${'A'.repeat(10000)}\n */\n`;

        assert.strictEqual(result, expectedLicense);
    });
});