const { describe, it } = require('mocha');
const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const fs = require('fs/promises');
const { ESLint } = require('/UT/dataset/eslint/lib/eslint/eslint.js'); // Assuming ESLint is exported appropriately
const Retrier = require('some-retrier-module'); // Placeholder for the actual Retrier module

describe('ESLint.outputFixes', function () {

    beforeEach(function() {
        // Stubbing the fs.writeFile method
        this.writeFileStub = sinon.stub(fs, 'writeFile').resolves();
        // Stub the Retrier class and its retry method
        this.retryStub = sinon.stub(Retrier.prototype, 'retry').callsFake(async (fn) => fn());
    });

    afterEach(function() {
        sinon.restore();
    });

    it('should throw error if results is not an array', async function () {
        await assert.rejects(
            async () => {
                await ESLint.outputFixes('not-an-array');
            },
            {
                message: "'results' must be an array"
            }
        );
    });

    it('should throw error if results contains non-object elements', async function () {
        await assert.rejects(
            async () => {
                await ESLint.outputFixes([null, 'string', 42]);
            },
            {
                message: "'results' must include only objects"
            }
        );
    });

    it('should throw error if filePath is not absolute', async function () {
        await assert.rejects(
            async () => {
                await ESLint.outputFixes([{ filePath: './relative/path', output: 'some content' }]);
            },
            /Error/
        );
    });

    it('should successfully write files for valid results', async function () {
        const results = [
            { filePath: path.resolve('/absolute/path1'), output: 'content1' },
            { filePath: path.resolve('/absolute/path2'), output: 'content2' }
        ];

        await ESLint.outputFixes(results);

        assert.strictEqual(this.writeFileStub.callCount, results.length);
        for (let i = 0; i < results.length; i++) {
            assert(this.writeFileStub.calledWithExactly(results[i].filePath, results[i].output));
        }
    });

    it('should retry writing files if a retryable error occurs', async function () {
        const error = new Error('Too many open files');
        error.code = 'EMFILE';
        this.writeFileStub.onFirstCall().rejects(error).onSecondCall().resolves();

        const result = { filePath: path.resolve('/absolute/path1'), output: 'content1' };
        await ESLint.outputFixes([result]);

        assert.strictEqual(this.retryStub.callCount, 1);
        assert(this.writeFileStub.calledTwice);
    });

    it('should not retry for non-retryable errors', async function () {
        const error = new Error('Permission denied');
        error.code = 'EACCES';
        this.writeFileStub.rejects(error);

        const result = { filePath: path.resolve('/absolute/path1'), output: 'content1' };
        await assert.rejects(ESLint.outputFixes([result]), /Permission denied/);

        assert.strictEqual(this.retryStub.callCount, 0);
    });

    it('should handle empty results array gracefully', async function () {
        await ESLint.outputFixes([]);
        assert.strictEqual(this.writeFileStub.callCount, 0);
    });
});