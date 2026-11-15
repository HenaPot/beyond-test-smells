const assert = require('assert');
const path = require('path');
const { injectOneSync } = require('/UT/dataset/mindjs/packages/common/src/utils/inject.utils.js');

// Assuming these are required utility functions or stubs for the test.
const injectSync = (injector, token, notFoundValue) => {
    // Mocking the actual injectSync behavior
    if (injector[token] !== undefined) {
        return injector[token];
    }
    return notFoundValue;
};

const isArray = (value) => Array.isArray(value);

const first = (array) => array[0];

describe('injectOneSync', function() {
    it('should return the first element if the result is an array', function() {
        const injector = { token: [42, 43] };
        const result = injectOneSync(injector, 'token');
        assert.strictEqual(result, 42);
    });

    it('should return the result directly if it is not an array', function() {
        const injector = { token: 42 };
        const result = injectOneSync(injector, 'token');
        assert.strictEqual(result, 42);
    });

    it('should return the notFoundValue if the token is not found', function() {
        const injector = {};
        const result = injectOneSync(injector, 'nonexistentToken', 'default');
        assert.strictEqual(result, 'default');
    });

    it('should return undefined if the token is not found and no notFoundValue is provided', function() {
        const injector = {};
        const result = injectOneSync(injector, 'nonexistentToken');
        assert.strictEqual(result, undefined);
    });

    it('should handle null as notFoundValue', function() {
        const injector = {};
        const result = injectOneSync(injector, 'nonexistentToken', null);
        assert.strictEqual(result, null);
    });

    it('should handle an empty array as a valid result', function() {
        const injector = { token: [] };
        const result = injectOneSync(injector, 'token');
        assert.strictEqual(result, undefined);
    });

    it('should handle various data types in injection', function() {
        const injector = {
            number: 123,
            string: "test",
            object: { key: "value" },
            array: [1, 2, 3],
            boolean: true
        };

        assert.strictEqual(injectOneSync(injector, 'number'), 123);
        assert.strictEqual(injectOneSync(injector, 'string'), "test");
        assert.deepStrictEqual(injectOneSync(injector, 'object'), { key: "value" });
        assert.strictEqual(injectOneSync(injector, 'array'), 1);
        assert.strictEqual(injectOneSync(injector, 'boolean'), true);
    });

    it('should handle NaN and Infinity as values', function() {
        const injector = {
            nan: NaN,
            infinity: Infinity
        };

        assert(isNaN(injectOneSync(injector, 'nan')));
        assert.strictEqual(injectOneSync(injector, 'infinity'), Infinity);
    });

    it('should not throw and return undefined when injector is null or undefined', function() {
        assert.strictEqual(injectOneSync(null, 'token'), undefined);
        assert.strictEqual(injectOneSync(undefined, 'token'), undefined);
    });

    it('should handle falsy values in the injector', function() {
        const injector = {
            zero: 0,
            emptyString: '',
            falseValue: false
        };
        assert.strictEqual(injectOneSync(injector, 'zero'), 0);
        assert.strictEqual(injectOneSync(injector, 'emptyString'), '');
        assert.strictEqual(injectOneSync(injector, 'falseValue'), false);
    });
});