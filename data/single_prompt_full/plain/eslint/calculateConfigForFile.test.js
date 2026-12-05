const assert = require('assert');
const path = require('path');
const sinon = require('sinon');
const eslint = require('eslint');

describe('ESLint.prototype.calculateConfigForFile', function() {
    let ESLint;
    let eslintInstance;
    let configLoaderStub;

    beforeEach(function() {
        ESLint = new eslint.ESLint();
        eslintInstance = new ESLint();
        
        // Stub the private configLoader
        configLoaderStub = {
            loadConfigArrayForFile: sinon.stub()
        };
        
        // Replace the private member with our stub
        const privateMembers = new WeakMap();
        privateMembers.set(eslintInstance, {
            options: { cwd: process.cwd() },
            configLoader: configLoaderStub
        });
        sinon.stub(eslint, 'ESLint').returns(eslintInstance);
    });

    afterEach(function() {
        sinon.restore();
    });

    it('should throw an error when filePath is not a non-empty string', async function() {
        const invalidInputs = [null, undefined, '', 123, {}, []];

        for (const input of invalidInputs) {
            await assert.rejects(
                async () => eslintInstance.calculateConfigForFile(input),
                {
                    name: 'Error',
                    message: "'filePath' must be a non-empty string"
                }
            );
        }
    });

    it('should resolve the absolute path using options.cwd', async function() {
        const relativePath = 'test.js';
        const expectedPath = path.resolve(process.cwd(), relativePath);
        const mockConfig = { rules: {} };
        
        configLoaderStub.loadConfigArrayForFile.resolves({
            getConfig: () => mockConfig
        });

        await eslintInstance.calculateConfigForFile(relativePath);
        
        assert.ok(configLoaderStub.loadConfigArrayForFile.calledWith(expectedPath));
    });

    it('should throw an error when config file is missing', async function() {
        configLoaderStub.loadConfigArrayForFile.resolves(null);
        
        await assert.rejects(
            async () => eslintInstance.calculateConfigForFile('test.js'),
            {
                name: 'Error',
                message: 'Could not find config file.',
                messageTemplate: 'config-file-missing'
            }
        );
    });

    it('should return the config for the given file', async function() {
        const mockConfig = { rules: { semi: 'error' } };
        const mockConfigArray = {
            getConfig: sinon.stub().returns(mockConfig)
        };
        
        configLoaderStub.loadConfigArrayForFile.resolves(mockConfigArray);

        const result = await eslintInstance.calculateConfigForFile('test.js');
        
        assert.deepStrictEqual(result, mockConfig);
        assert.ok(mockConfigArray.getConfig.calledOnce);
    });
});
