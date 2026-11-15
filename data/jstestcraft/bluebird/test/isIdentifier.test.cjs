// Assume the function is exported as a named export from /UT/dataset/bluebird/src/util.js
const assert = require('assert');
const path = require('path');

// Import the function to be tested
const { isIdentifier } = require(path.resolve('/UT/dataset/bluebird/src/util.js'));

describe('isIdentifier', function () {

    it('should return true for valid identifiers', function () {
        assert.strictEqual(isIdentifier('validIdentifier'), true);
        assert.strictEqual(isIdentifier('valid123'), true);
        assert.strictEqual(isIdentifier('_valid'), true);
        assert.strictEqual(isIdentifier('$valid'), true);
        assert.strictEqual(isIdentifier('validIdent_123'), true);
    });

    it('should return false for invalid identifiers', function () {
        assert.strictEqual(isIdentifier('123invalid'), false);
        assert.strictEqual(isIdentifier('!invalid'), false);
        assert.strictEqual(isIdentifier('invalid identifier'), false);
        assert.strictEqual(isIdentifier(''), false);
    });

    it('should return false for null, undefined, NaN', function () {
        assert.strictEqual(isIdentifier(null), false);
        assert.strictEqual(isIdentifier(undefined), false);
        assert.strictEqual(isIdentifier(NaN), false);
    });

    it('should return false for numeric values', function () {
        assert.strictEqual(isIdentifier(0), false);
        assert.strictEqual(isIdentifier(-1), false);
        assert.strictEqual(isIdentifier(1.23), false);
        assert.strictEqual(isIdentifier(Infinity), false);
        assert.strictEqual(isIdentifier(-Infinity), false);
    });

    it('should return false for non-string types', function () {
        assert.strictEqual(isIdentifier([]), false);
        assert.strictEqual(isIdentifier({}), false);
        assert.strictEqual(isIdentifier(true), false);
        assert.strictEqual(isIdentifier(false), false);
        assert.strictEqual(isIdentifier(() => {}), false);
    });

    it('should handle edge cases with special characters', function () {
        assert.strictEqual(isIdentifier('@invalid'), false);
        assert.strictEqual(isIdentifier('valid@'), false);
        assert.strictEqual(isIdentifier('valid#'), false);
        assert.strictEqual(isIdentifier('valid$'), true);  // $ is allowed in identifiers
    });

    it('should handle potential security issues', function () {
        assert.strictEqual(isIdentifier('../../../etc/passwd'), false);
        assert.strictEqual(isIdentifier('eval("console.log(1)")'), false);
    });
});