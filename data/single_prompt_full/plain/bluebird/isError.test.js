const bluebird = require('bluebird');
const assert = require('assert');
const { describe, it } = require('mocha');

describe('bluebird.CancellationError.prototype.constructor$.isError', function() {
    it('should be a function', function() {
        assert.strictEqual(
            typeof bluebird.CancellationError.prototype.constructor$.isError,
            'function',
            'Expected isError to be a function'
        );
    });

    it('should return true for Error objects', function() {
        const error = new Error('Test error');
        assert.strictEqual(
            bluebird.CancellationError.prototype.constructor$.isError(error),
            true,
            'Expected isError to return true for Error objects'
        );
    });

    it('should return false for non-Error objects', function() {
        assert.strictEqual(
            bluebird.CancellationError.prototype.constructor$.isError({}),
            false,
            'Expected isError to return false for plain objects'
        );
        assert.strictEqual(
            bluebird.CancellationError.prototype.constructor$.isError(null),
            false,
            'Expected isError to return false for null'
        );
        assert.strictEqual(
            bluebird.CancellationError.prototype.constructor$.isError(undefined),
            false,
            'Expected isError to return false for undefined'
        );
        assert.strictEqual(
            bluebird.CancellationError.prototype.constructor$.isError('string'),
            false,
            'Expected isError to return false for strings'
        );
        assert.strictEqual(
            bluebird.CancellationError.prototype.constructor$.isError(123),
            false,
            'Expected isError to return false for numbers'
        );
    });

    it('should recognize Error subclasses', function() {
        class CustomError extends Error {}
        const customError = new CustomError('Custom error');
        
        assert.strictEqual(
            bluebird.CancellationError.prototype.constructor$.isError(customError),
            true,
            'Expected isError to return true for Error subclasses'
        );
    });
});
