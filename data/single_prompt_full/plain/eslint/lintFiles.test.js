const assert = require('assert');
const { ESLint } = require('eslint');
const sinon = require('sinon');
const fs = require('fs');

describe('ESLint.prototype.lintFiles', function() {
    // Increase timeout since linting can take a while
    this.timeout(5000);

    let eslint;
    let sandbox;

    beforeEach(() => {
        sandbox = sinon.createSandbox();
        eslint = new ESLint();
    });

    afterEach(() => {
        sandbox.restore();
    });

    it('should throw error when patterns is not a non-empty string or array of non-empty strings', async function() {
        const invalidPatterns = [
            null,
            undefined,
            true,
            123,
            {},
            [''],
            ['']
        ];

        for (const pattern of invalidPatterns) {
            try {
                await eslint.lintFiles(pattern);
                assert.fail('Expected error to be thrown');
            } catch (error) {
                assert.strictEqual(
                    error.message,
                    "'patterns' must be a non-empty string or an array of non-empty strings"
                );
            }
        }
    });

    it('should handle empty string pattern with passOnNoPatterns=true', async function() {
        const eslint = new ESLint({ passOnNoPatterns: true });
        const results = await eslint.lintFiles('');
        assert.deepStrictEqual(results, []);
    });

    it('should handle empty array pattern with passOnNoPatterns=true', async function() {
        const eslint = new ESLint({ passOnNoPatterns: true });
        const results = await eslint.lintFiles([]);
        assert.deepStrictEqual(results, []);
    });

    it('should use current directory (.) when patterns is empty string', async function() {
        const results = await eslint.lintFiles('');
        assert(Array.isArray(results));
        // We can't assert specific results since it depends on the actual filesystem
    });

    it('should use current directory (.) when patterns is empty array', async function() {
        const results = await eslint.lintFiles([]);
        assert(Array.isArray(results));
    });

    it('should normalize string pattern to array', async function() {
        const mockResults = [{ messages: [] }];
        sandbox.stub(eslint, '_processFiles').resolves(mockResults);
        
        const results = await eslint.lintFiles('*.js');
        assert.deepStrictEqual(results, mockResults);
    });

    it('should handle array of patterns', async function() {
        const mockResults = [{ messages: [] }];
        sandbox.stub(eslint, '_processFiles').resolves(mockResults);
        
        const results = await eslint.lintFiles(['*.js', 'src/**/*.js']);
        assert.deepStrictEqual(results, mockResults);
    });

    it('should delete cache file when cache is false', async function() {
        const tempCachePath = './temp-cache-file';
        fs.writeFileSync(tempCachePath, 'test');
        
        sandbox.stub(eslint, '_processFiles').resolves([]);
        
        const eslintWithCache = new ESLint({
            cache: false,
            cacheLocation: tempCachePath
        });
        
        await eslintWithCache.lintFiles('*.js');
        assert.strictEqual(fs.existsSync(tempCachePath), false);
    });

    it('should not throw when deleting non-existent cache file', async function() {
        const nonExistentCachePath = './non-existent-cache-file';
        
        sandbox.stub(eslint, '_processFiles').resolves([]);
        
        const eslintWithCache = new ESLint({
            cache: false,
            cacheLocation: nonExistentCachePath
        });
        
        await assert.doesNotReject(eslintWithCache.lintFiles('*.js'));
    });

    it('should handle file reading errors', async function() {
        const testError = new Error('Test error');
        testError.code = 'ENOENT';
        
        sandbox.stub(fs.promises, 'readFile').rejects(testError);
        
        try {
            await eslint.lintFiles('non-existent-file.js');
            assert.fail('Expected error to be thrown');
        } catch (error) {
            assert.strictEqual(error, testError);
        }
    });
});
