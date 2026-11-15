const assert = require('assert');
const sinon = require('sinon');
const { calculateConfigArray } = require('/UT/dataset/eslint/lib/config/config-loader.js');
const FlatConfigArray = require('/UT/dataset/eslint/lib/config/flat-config-array');
const { EventEmitter } = require('events');

// Mock function to simulate loading config file
async function mockLoadConfigFile(filePath, useFlag) {
    if (filePath === 'emptyConfig') {
        return {}; // Simulates an empty CommonJS config
    } else if (filePath === 'undefinedConfig') {
        return undefined; // Simulates an empty ESM config
    } else if (filePath === 'validArrayConfig') {
        return [{ name: "array-config" }];
    } else if (filePath === 'validObjectConfig') {
        return { name: "object-config" };
    }
    throw new Error('File not found');
}

describe('ConfigLoader', function () {
    let sandbox;
    let warningService;

    beforeEach(function () {
        sandbox = sinon.createSandbox();
        warningService = new EventEmitter();
        sandbox.stub(global, 'loadConfigFile').callsFake(mockLoadConfigFile);
    });

    afterEach(function () {
        sandbox.restore();
    });

    describe('calculateConfigArray', function () {
        it('should return config array with valid configuration file array', async function () {
            const options = {
                baseConfig: [],
                defaultConfigs: [],
                warningService,
            };
            const configs = await calculateConfigArray('validArrayConfig', '/base/path', options);
            assert(Array.isArray(configs));
            assert.strictEqual(configs.length, 1);
            assert.strictEqual(configs[0].name, "array-config");
        });

        it('should return config array with valid configuration object', async function () {
            const options = {
                baseConfig: [],
                defaultConfigs: [],
                warningService,
            };
            const configs = await calculateConfigArray('validObjectConfig', '/base/path', options);
            assert(Array.isArray(configs));
            assert.strictEqual(configs.length, 1);
            assert.strictEqual(configs[0].name, "object-config");
        });

        it('should emit warning for empty config file', async function () {
            const options = {
                baseConfig: [],
                defaultConfigs: [],
                warningService,
            };
            const warningStub = sandbox.stub(warningService, 'emitEmptyConfigWarning');
            await calculateConfigArray('emptyConfig', '/base/path', options);
            assert(warningStub.calledOnceWith('emptyConfig'));
        });

        it('should emit warning for undefined config (empty ESM)', async function () {
            const options = {
                baseConfig: [],
                defaultConfigs: [],
                warningService,
            };
            const warningStub = sandbox.stub(warningService, 'emitEmptyConfigWarning');
            await calculateConfigArray('undefinedConfig', '/base/path', options);
            assert(warningStub.calledOnceWith('undefinedConfig'));
        });

        it('should add default configs', async function () {
            const options = {
                baseConfig: [],
                defaultConfigs: [{ name: 'default-config' }],
                warningService,
            };
            const configs = await calculateConfigArray('undefinedConfig', '/base/path', options);
            assert.strictEqual(configs.length, 1);
            assert.strictEqual(configs[0].name, 'default-config');
        });

        it('should handle ignore patterns correctly', async function () {
            const options = {
                baseConfig: [],
                ignorePatterns: ['node_modules/**', '*.log'],
                defaultConfigs: [],
                warningService,
                cwd: '/current/working/directory',
            };
            const configs = await calculateConfigArray('undefinedConfig', '/base/path', options);

            const ignoreConfig = configs.find(c => c.ignores && c.basePath === '/current/working/directory');
            assert.ok(ignoreConfig);
            assert.deepStrictEqual(ignoreConfig.ignores, ['node_modules/**', '*.log']);
        });

        it('should handle overrideConfig as an Array', async function () {
            const options = {
                baseConfig: [],
                overrideConfig: [{ name: 'override-array' }],
                defaultConfigs: [],
                warningService,
            };
            const configs = await calculateConfigArray('undefinedConfig', '/base/path', options);
            const overrideConfig = configs.find(c => c.name === 'override-array');
            assert.ok(overrideConfig);
        });

        it('should handle overrideConfig as an Object', async function () {
            const options = {
                baseConfig: [],
                overrideConfig: { name: 'override-object' },
                defaultConfigs: [],
                warningService,
            };
            const configs = await calculateConfigArray('undefinedConfig', '/base/path', options);
            const overrideConfig = configs.find(c => c.name === 'override-object');
            assert.ok(overrideConfig);
        });

        it('should normalize configs', async function () {
            const options = {
                baseConfig: [],
                defaultConfigs: [],
                warningService,
            };
            const stubNormalize = sandbox.stub(FlatConfigArray.prototype, 'normalize').resolves();
            await calculateConfigArray('validObjectConfig', '/base/path', options);
            assert(stubNormalize.calledOnce);
        });

        it('should handle no config file case gracefully', async function () {
            const options = {
                baseConfig: [],
                defaultConfigs: [],
                warningService,
            };
            const configs = await calculateConfigArray(null, '/base/path', options);
            assert(Array.isArray(configs));
            assert.strictEqual(configs.length, 0);
        });
        
        it('should throw error for non-existent file', async function () {
            const options = {
                baseConfig: [],
                defaultConfigs: [],
                warningService,
            };

            await assert.rejects(async () => {
                await calculateConfigArray('nonExistentFile', '/base/path', options);
            }, /File not found/);
        });
    });
});