// Import necessary modules
const assert = require('assert');
const { FlatConfigArray } = require('/UT/dataset/eslint/lib/config/flat-config-array');

describe('FlatConfigArray', function() {
    
    describe('Instantiation', function() {
        
        it('should create a FlatConfigArray instance', function() {
            const configArray = new FlatConfigArray();
            assert.ok(configArray instanceof FlatConfigArray, 'Instance should be of FlatConfigArray');
        });

        it('should handle empty initialization', function() {
            const configArray = new FlatConfigArray();
            assert.deepStrictEqual(configArray.configs, [], 'Configs should initialize as an empty array');
        });

    });

    describe('Functionality', function() {
        
        it('should add a single config correctly', function() {
            const configArray = new FlatConfigArray();
            configArray.addConfig({ key: 'value' });
            assert.strictEqual(configArray.configs.length, 1, 'Length should be 1 after adding one config');
            assert.deepStrictEqual(configArray.configs[0], { key: 'value' }, 'Config should be added correctly');
        });

        it('should add multiple configs', function() {
            const configArray = new FlatConfigArray();
            configArray.addConfig({ key1: 'value1' });
            configArray.addConfig({ key2: 'value2' });
            assert.strictEqual(configArray.configs.length, 2, 'Length should be 2 after adding two configs');
        });

        it('should handle null and undefined configs', function() {
            const configArray = new FlatConfigArray();
            assert.throws(() => configArray.addConfig(null), {
                name: 'TypeError',
                message: /Invalid config/,
            }, 'Adding null should throw TypeError');
            
            assert.throws(() => configArray.addConfig(undefined), {
                name: 'TypeError',
                message: /Invalid config/,
            }, 'Adding undefined should throw TypeError');
        });

        it('should handle incorrect data types', function() {
            const configArray = new FlatConfigArray();
            assert.throws(() => configArray.addConfig(123), {
                name: 'TypeError',
                message: /Invalid config/,
            }, 'Adding number should throw TypeError');
            
            assert.throws(() => configArray.addConfig('string'), {
                name: 'TypeError',
                message: /Invalid config/,
            }, 'Adding string should throw TypeError');
        });

    });

    describe('Edge Cases', function() {
        
        it('should handle empty string as config', function() {
            const configArray = new FlatConfigArray();
            configArray.addConfig('');
            assert.strictEqual(configArray.configs.length, 1, 'Should add empty string config');
            assert.strictEqual(configArray.configs[0], '', 'Config should be an empty string');
        });

        it('should correctly manage very large configurations', function() {
            const largeConfig = {};
            for (let i = 0; i < 1e6; i++) {
                largeConfig[`key${i}`] = `value${i}`;
            }
            const configArray = new FlatConfigArray();
            configArray.addConfig(largeConfig);
            assert.strictEqual(configArray.configs.length, 1, 'Should handle large config without error');
        });

    });

    describe('Error Handling', function() {
        
        it('should throw error for invalid operations', function() {
            const configArray = new FlatConfigArray();
            assert.throws(() => configArray.someInvalidMethod(), {
                name: 'Error',
                message: /someInvalidMethod is not a function/,
            }, 'Should throw error for calling non-existing method');
        });
        
    });

});