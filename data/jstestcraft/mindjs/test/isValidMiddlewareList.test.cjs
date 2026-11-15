const assert = require('assert');
const { every } = require('lodash');
const { isArray, isFunction } = require('lodash');
const validateMiddlewareList = require('/UT/dataset/mindjs/packages/routing/src/utils/index.js');

describe('validateMiddlewareList', function() {

    it('should return true for an array of functions', function() {
        const input = [() => {}, function() {}, async () => {}, () => 42];
        assert.strictEqual(validateMiddlewareList(input), true);
    });

    it('should return false for non-array input', function() {
        const inputs = [null, undefined, 42, 'string', {}, () => {}];
        inputs.forEach(input => {
            assert.strictEqual(validateMiddlewareList(input), false);
        });
    });

    it('should return false for array with non-function elements', function() {
        const inputs = [
            [() => {}, 42],
            [() => {}, null],
            [function() {}, 'string'],
            [async () => {}, {}],
            [() => 42, false]
        ];
        inputs.forEach(input => {
            assert.strictEqual(validateMiddlewareList(input), false);
        });
    });

    it('should return true for an empty array', function() {
        const input = [];
        assert.strictEqual(validateMiddlewareList(input), true);
    });

    it('should handle large arrays of functions', function() {
        const input = new Array(1000).fill(() => {});
        assert.strictEqual(validateMiddlewareList(input), true);
    });

    it('should return false for arrays with boundary condition elements', function() {
        const inputs = [
            [() => {}, NaN],
            [() => {}, Infinity],
            [() => {}, -Infinity]
        ];
        inputs.forEach(input => {
            assert.strictEqual(validateMiddlewareList(input), false);
        });
    });

    it('should handle edge cases with unusual functions', function() {
        const inputs = [
            [function*() {}, async function() {}, async () => {}],
            [() => ({a: 1}), function named() {}, () => true]
        ];
        inputs.forEach(input => {
            assert.strictEqual(validateMiddlewareList(input), true);
        });
    });

});