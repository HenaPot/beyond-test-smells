const assert = require('assert');
const path = require('path');
const sinon = require('sinon'); // For mocking, if needed
const { locateConfigFileToUse } = require('/UT/dataset/eslint/lib/config/config-loader.js');
const findUp = require('find-up');

// Mocking findUp for testing purposes
let findUpStub;

describe('ConfigLoader', function() {
    beforeEach(() => {
        // Prepare stubs for findUp to return controlled results
        findUpStub = sinon.stub(findUp, 'sync');
    });

    afterEach(() => {
        // Restore the original functionality after each test
        findUpStub.restore();
    });

    describe('locateConfigFileToUse', function() {
        it('should resolve to the provided config file path when useConfigFile is a string', async function() {
            const result = await locateConfigFileToUse({
                useConfigFile: 'custom-config.js',
                cwd: '/home/user/project'
            });

            assert.strictEqual(result.configFilePath, path.resolve('/home/user/project', 'custom-config.js'));
            assert.strictEqual(result.basePath, '/home/user/project');
        });

        it('should search for eslint.config.js if useConfigFile is not a string and not false', async function() {
            findUpStub.returns('/home/user/project/eslint.config.js');

            const result = await locateConfigFileToUse({
                useConfigFile: undefined,
                cwd: '/home/user/project'
            });

            assert.strictEqual(result.configFilePath, '/home/user/project/eslint.config.js');
            assert.strictEqual(result.basePath, path.dirname('/home/user/project/eslint.config.js'));
        });

        it('should return undefined configFilePath if no config file is found', async function() {
            findUpStub.returns(null);

            const result = await locateConfigFileToUse({
                useConfigFile: undefined,
                cwd: '/home/user/project'
            });

            assert.strictEqual(result.configFilePath, null);
            assert.strictEqual(result.basePath, '/home/user/project');
        });

        it('should handle null useConfigFile correctly', async function() {
            const result = await locateConfigFileToUse({
                useConfigFile: null,
                cwd: '/home/user/project'
            });

            assert.strictEqual(result.configFilePath, null);
            assert.strictEqual(result.basePath, '/home/user/project');
        });

        it('should not search for config files when useConfigFile is explicitly false', async function() {
            const result = await locateConfigFileToUse({
                useConfigFile: false,
                cwd: '/home/user/project'
            });

            assert.strictEqual(result.configFilePath, undefined);
            assert.strictEqual(result.basePath, '/home/user/project');
        });

        it('should throw a TypeError if useConfigFile is an unexpected type', async function() {
            try {
                await locateConfigFileToUse({
                    useConfigFile: 123,
                    cwd: '/home/user/project'
                });
                assert.fail('No error was thrown for a non-string, non-boolean useConfigFile');
            } catch (error) {
                assert.strictEqual(error.name, 'TypeError');
            }
        });

        it('should handle edge case with empty string as useConfigFile gracefully', async function() {
            const result = await locateConfigFileToUse({
                useConfigFile: '',
                cwd: '/home/user/project'
            });

            assert.strictEqual(result.configFilePath, path.resolve('/home/user/project', ''));
            assert.strictEqual(result.basePath, '/home/user/project');
        });
    });
});