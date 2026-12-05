const assert = require('assert');
const { ESLint } = require('eslint');
const fs = require('fs').promises;
const path = require('path');
const sinon = require('sinon');

describe('ESLint.outputFixes', function() {
    let eslint;
    let writeFileStub;

    beforeEach(function() {
        eslint = new ESLint();
        writeFileStub = sinon.stub(fs, 'writeFile');
    });

    afterEach(function() {
        sinon.restore();
    });

    it('should throw error when results is not an array', async function() {
        try {
            await eslint.outputFixes('not an array');
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.strictEqual(error.message, "'results' must be an array");
        }
    });

    it('should throw error when results contains non-object items', async function() {
        try {
            await eslint.outputFixes(['string', null, 123]);
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.strictEqual(error.message, "'results' must include only objects");
        }
    });

    it('should skip items without output or with relative filePath', async function() {
        const results = [
            { filePath: '/absolute/path.js' }, // no output
            { output: 'fixed code' }, // no filePath
            { filePath: 'relative/path.js', output: 'fixed code' }, // relative path
            { filePath: '/absolute/path.js', output: 'fixed code' } // valid
        ];

        writeFileStub.resolves();

        await eslint.outputFixes(results);

        assert.strictEqual(writeFileStub.callCount, 1);
        assert.deepStrictEqual(writeFileStub.firstCall.args, [
            '/absolute/path.js',
            'fixed code'
        ]);
    });

    it('should write files for valid results', async function() {
        const results = [
            { filePath: '/path1.js', output: 'code1' },
            { filePath: '/path2.js', output: 'code2' }
        ];

        writeFileStub.resolves();

        await eslint.outputFixes(results);

        assert.strictEqual(writeFileStub.callCount, 2);
        assert.deepStrictEqual(writeFileStub.firstCall.args, ['/path1.js', 'code1']);
        assert.deepStrictEqual(writeFileStub.secondCall.args, ['/path2.js', 'code2']);
    });

    it('should retry on specific error codes', async function() {
        const results = [
            { filePath: '/path.js', output: 'code' }
        ];

        // First fail with ENFILE, then succeed
        writeFileStub
            .onFirstCall().rejects({ code: 'ENFILE' })
            .onSecondCall().resolves();

        await eslint.outputFixes(results);

        assert.strictEqual(writeFileStub.callCount, 2);
    });

    it('should propagate non-retryable errors', async function() {
        const results = [
            { filePath: '/path.js', output: 'code' }
        ];

        const testError = new Error('Test error');
        writeFileStub.rejects(testError);

        try {
            await eslint.outputFixes(results);
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.strictEqual(error, testError);
        }
    });
});
