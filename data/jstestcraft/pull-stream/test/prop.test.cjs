// File: /UT/dataset/pull-stream/util/prop.test.js

const assert = require('assert');
const prop = require('/UT/dataset/pull-stream/util/prop.js');

describe('prop', function () {
    it('should return a function that retrieves the value of the specified property when key is a string', function () {
        const key = 'name';
        const obj = { name: 'Alice', age: 30 };
        const getName = prop(key);
        assert.strictEqual(typeof getName, 'function');
        assert.strictEqual(getName(obj), 'Alice');
    });

    it('should return a function that executes the regex when key is a RegExp object', function () {
        const key = /hello/;
        const data = 'hello world';
        const getMatch = prop(key);
        assert.strictEqual(typeof getMatch, 'function');
        assert.strictEqual(getMatch(data), 'hello');
    });

    it('should return the key itself if it is not a string or RegExp', function () {
        const key = 123;
        const result = prop(key);
        assert.strictEqual(result, key);
    });

    it('should return null if key is null', function () {
        const key = null;
        const result = prop(key);
        assert.strictEqual(result, null);
    });

    it('should return undefined if key is undefined', function () {
        const key = undefined;
        const result = prop(key);
        assert.strictEqual(result, undefined);
    });

    it('should handle boundary conditions with empty objects and strings', function () {
        const key = 'name';
        const obj = {};
        const getName = prop(key);
        assert.strictEqual(getName(obj), undefined);

        const key2 = '';
        const getEmptyKey = prop(key2);
        assert.strictEqual(getEmptyKey(obj), undefined);
        
        const regexKey = /test/;
        const emptyData = '';
        const getMatch = prop(regexKey);
        assert.strictEqual(getMatch(emptyData), null);
    });

    it('should handle invalid regex without crashing', function () {
        const invalidKey = {};
        const result = prop(invalidKey);
        assert.strictEqual(result, invalidKey);
    });

    it('should handle number keys as properties', function () {
        const key = 0;
        const obj = [1, 2, 3];
        const getZeroIndex = prop(key);
        assert.strictEqual(getZeroIndex, 0);
    });

    it('should return function that returns undefined for non-matching regex', function () {
        const key = /notfound/;
        const data = 'hello world';
        const getMatch = prop(key);
        assert.strictEqual(getMatch(data), null);
    });
});