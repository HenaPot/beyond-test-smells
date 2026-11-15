// File: /UT/dataset/mindjs/packages/routing/test/utils/index.test.js

const assert = require('assert');
const { normalizeRoutePath } = require('/UT/dataset/mindjs/packages/routing/src/utils/index');

describe('normalizeRoutePath', function() {

    it('should return the same path if it starts with a /', function() {
        const input = '/home';
        const result = normalizeRoutePath(input);
        assert.strictEqual(result, '/home');
    });

    it('should prepend a / if the path does not start with one', function() {
        const input = 'home';
        const result = normalizeRoutePath(input);
        assert.strictEqual(result, '/home');
    });

    it('should handle an empty string input', function() {
        const input = '';
        const result = normalizeRoutePath(input);
        assert.strictEqual(result, '/');
    });

    it('should handle a single slash as input', function() {
        const input = '/';
        const result = normalizeRoutePath(input);
        assert.strictEqual(result, '/');
    });

    it('should handle null input by throwing an error', function() {
        assert.throws(() => {
            normalizeRoutePath(null);
        }, {
            name: 'TypeError',
            message: /cannot read properties of null/i
        });
    });

    it('should handle undefined input by throwing an error', function() {
        assert.throws(() => {
            normalizeRoutePath(undefined);
        }, {
            name: 'TypeError',
            message: /cannot read properties of undefined/i
        });
    });

    it('should handle non-string inputs by throwing an error', function() {
        assert.throws(() => {
            normalizeRoutePath(123);
        }, {
            name: 'TypeError',
            message: /is not a function/i
        });
    });

    it('should handle excessive slashes gracefully', function() {
        const input = '///excess';
        const result = normalizeRoutePath(input);
        assert.strictEqual(result, '///excess');
    });

    it('should handle paths with spaces', function() {
        const input = 'path with spaces';
        const result = normalizeRoutePath(input);
        assert.strictEqual(result, '/path with spaces');
    });

    it('should handle paths with special characters', function() {
        const input = 'path@#!$%^&*()';
        const result = normalizeRoutePath(input);
        assert.strictEqual(result, '/path@#!$%^&*()');
    });

});