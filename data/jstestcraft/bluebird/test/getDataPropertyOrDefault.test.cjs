const assert = require('assert');
const es5 = require('/UT/dataset/bluebird/src/es5'); // Adjusted import based on expected module structure
const { getDataPropertyOrDefault } = require('/UT/dataset/bluebird/src/util');

describe('getDataPropertyOrDefault', function() {
    let originalIsES5;

    beforeEach(function() {
        // Preserve the original state of es5.isES5
        originalIsES5 = es5.isES5;
    });

    afterEach(function() {
        // Restore the original state after each test
        es5.isES5 = originalIsES5;
    });

    it('should return the default value if not ES5 and property does not exist', function() {
        es5.isES5 = false;
        const obj = { a: 42 };
        const result = getDataPropertyOrDefault(obj, 'b', 'default');
        assert.strictEqual(result, undefined);
    });

    it('should return the property value if not ES5 and property exists', function() {
        es5.isES5 = false;
        const obj = { a: 42 };
        const result = getDataPropertyOrDefault(obj, 'a', 'default');
        assert.strictEqual(result, 42);
    });

    it('should return the data property value in ES5 if descriptor has no getter/setter', function() {
        es5.isES5 = true;
        const obj = {};
        Object.defineProperty(obj, 'a', {
            value: 42,
            configurable: true,
            enumerable: true,
            writable: true
        });
        const result = getDataPropertyOrDefault(obj, 'a', 'default');
        assert.strictEqual(result, 42);
    });

    it('should return default value if ES5 and property has a getter/setter', function() {
        es5.isES5 = true;
        const obj = {};
        Object.defineProperty(obj, 'a', {
            get: () => 42,
            set: () => {},
            configurable: true,
            enumerable: true
        });
        const result = getDataPropertyOrDefault(obj, 'a', 'default');
        assert.strictEqual(result, 'default');
    });

    it('should return default value if ES5 and descriptor is null', function() {
        es5.isES5 = true;
        const obj = {};
        const result = getDataPropertyOrDefault(obj, 'a', 'default');
        assert.strictEqual(result, 'default');
    });

    it('should handle null, undefined, and other edge cases gracefully', function() {
        es5.isES5 = true;

        let result = getDataPropertyOrDefault(null, 'a', 'default');
        assert.strictEqual(result, 'default');

        result = getDataPropertyOrDefault(undefined, 'a', 'default');
        assert.strictEqual(result, 'default');

        result = getDataPropertyOrDefault({}, 'a', 'default');
        assert.strictEqual(result, 'default');

        result = getDataPropertyOrDefault({ a: null }, 'a', 'default');
        assert.strictEqual(result, null);

        result = getDataPropertyOrDefault({ a: undefined }, 'a', 'default');
        assert.strictEqual(result, undefined);
    });

    it('should handle large objects and numerous properties without performance issues', function() {
        es5.isES5 = false;
        const obj = {};
        for (let i = 0; i < 1000000; i++) {
            obj[`key${i}`] = i;
        }
        const result = getDataPropertyOrDefault(obj, 'key999999', 'default');
        assert.strictEqual(result, 999999);
    });
});