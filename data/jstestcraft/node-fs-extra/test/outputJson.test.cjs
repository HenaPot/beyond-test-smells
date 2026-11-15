const assert = require('assert');
const path = require('path');
const fs = require('fs/promises');
const sinon = require('sinon');
const { outputJson } = require('/UT/dataset/node-fs-extra/lib/json/output-json');
const { stringify } = require('/UT/dataset/node-fs-extra/lib/json/stringify');
const { outputFile } = require('/UT/dataset/node-fs-extra/lib/fs/output-file');

describe('outputJson', function() {
    let filePath;
    let data;
    let options;

    beforeEach(function() {
        filePath = path.join(__dirname, 'test.json');
        data = { key: 'value' };
        options = { spaces: 2 };
    });

    afterEach(async function() {
        // Clean up the test file if it exists
        try {
            await fs.unlink(filePath);
        } catch (err) {
            // Ignore error if file does not exist
        }
    });

    it('should output JSON to a file', async function() {
        const outputFileStub = sinon.stub(outputFile).resolves();
        const stringifyStub = sinon.stub(stringify).returns(JSON.stringify(data, null, options.spaces));

        await outputJson(filePath, data, options);

        assert(outputFileStub.calledOnceWith(filePath, JSON.stringify(data, null, options.spaces), options));
        assert(stringifyStub.calledOnceWith(data, options));

        outputFileStub.restore();
        stringifyStub.restore();
    });

    it('should handle empty data', async function() {
        const outputFileStub = sinon.stub(outputFile).resolves();
        const stringifyStub = sinon.stub(stringify).returns(JSON.stringify({}, null, options.spaces));

        await outputJson(filePath, {}, options);

        assert(outputFileStub.calledOnceWith(filePath, JSON.stringify({}, null, options.spaces), options));
        assert(stringifyStub.calledOnceWith({}, options));

        outputFileStub.restore();
        stringifyStub.restore();
    });

    it('should handle options not provided', async function() {
        const outputFileStub = sinon.stub(outputFile).resolves();
        const stringifyStub = sinon.stub(stringify).returns(JSON.stringify(data));

        await outputJson(filePath, data);

        assert(outputFileStub.calledOnceWith(filePath, JSON.stringify(data), {}));
        assert(stringifyStub.calledOnceWith(data, {}));

        outputFileStub.restore();
        stringifyStub.restore();
    });

    it('should throw an error if outputFile fails', async function() {
        const error = new Error('File write failed');
        const outputFileStub = sinon.stub(outputFile).rejects(error);

        await assert.rejects(async () => {
            await outputJson(filePath, data, options);
        }, error);

        outputFileStub.restore();
    });

    it('should throw an error if stringify fails', async function() {
        const error = new Error('Stringify failed');
        const stringifyStub = sinon.stub(stringify).throws(error);

        await assert.rejects(async () => {
            await outputJson(filePath, data, options);
        }, error);

        stringifyStub.restore();
    });

    it('should handle large data objects', async function() {
        const largeData = new Array(10000).fill(data);
        const outputFileStub = sinon.stub(outputFile).resolves();
        const stringifyStub = sinon.stub(stringify).returns(JSON.stringify(largeData, null, options.spaces));

        await outputJson(filePath, largeData, options);

        assert(outputFileStub.calledOnce);
        assert(stringifyStub.calledOnce);

        outputFileStub.restore();
        stringifyStub.restore();
    });

    it('should handle invalid file path', async function() {
        const invalidFilePath = '::invalid-path::';
        const outputFileStub = sinon.stub(outputFile).rejects(new Error('Invalid path'));

        await assert.rejects(async () => {
            await outputJson(invalidFilePath, data, options);
        }, /Invalid path/);

        outputFileStub.restore();
    });
});