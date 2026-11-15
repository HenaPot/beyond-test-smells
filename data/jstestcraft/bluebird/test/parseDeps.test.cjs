// Import necessary modules for testing
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { parseDeps } = require('/UT/dataset/bluebird/tools/utils.js');

describe('parseDeps', function() {

    it('should parse dependencies from a standard function definition', function() {
        const src = 'function(a, b, c)';
        const result = parseDeps(src);
        assert.deepStrictEqual(result, ['a', 'b', 'c']);
    });

    it('should handle functions with spaces between parameters', function() {
        const src = 'function( a , b , c )';
        const result = parseDeps(src);
        assert.deepStrictEqual(result, ['a', 'b', 'c']);
    });

    it('should handle functions with no parameters', function() {
        const src = 'function()';
        const result = parseDeps(src);
        assert.deepStrictEqual(result, ['']);
    });

    it('should handle functions with complex parameter names', function() {
        const src = 'function($arg1, _arg2, arg_3)';
        const result = parseDeps(src);
        assert.deepStrictEqual(result, ['$arg1', '_arg2', 'arg_3']);
    });

    it('should throw an error when the function format is incorrect', function() {
        const src = 'function incorrect format';
        assert.throws(() => parseDeps(src), {
            name: 'AssertionError',
            message: 'match.length === 2'
        });
    });

    it('should throw an error for an empty string', function() {
        const src = '';
        assert.throws(() => parseDeps(src), {
            name: 'AssertionError',
            message: 'match !== null'
        });
    });

    it('should handle functions with a single parameter', function() {
        const src = 'function(singleParam)';
        const result = parseDeps(src);
        assert.deepStrictEqual(result, ['singleParam']);
    });

    it('should handle functions with parameters having default values', function() {
        const src = 'function(param1 = 1, param2 = "test")';
        const result = parseDeps(src);
        assert.deepStrictEqual(result, ['param1 = 1', 'param2 = "test"']);
    });

    it('should throw if source is null or undefined', function() {
        assert.throws(() => parseDeps(null), {
            name: 'TypeError',
            message: 'Cannot read properties of null (reading \'exec\')'
        });

        assert.throws(() => parseDeps(undefined), {
            name: 'TypeError',
            message: 'Cannot read properties of undefined (reading \'exec\')'
        });
    });

    it('should handle inputs with additional whitespace or newlines', function() {
        const src = `function(\n   param1,\n   param2\n)`;
        const result = parseDeps(src);
        assert.deepStrictEqual(result, ['param1', 'param2']);
    });

    it('should handle functions with comments within parameters', function() {
        const src = 'function(param1 /* comment */, param2 // another comment)';
        const result = parseDeps(src);
        assert.deepStrictEqual(result, ['param1 /* comment */', 'param2 // another comment']);
    });

});