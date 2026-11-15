// Assuming the file errors.js exports the OperationalError function
const assert = require('assert');
const { join } = require('path');
const OperationalError = require(join(__dirname, 'dataset', 'bluebird', 'src', 'errors.js'));

describe('OperationalError', function() {
    it('should be an instance of OperationalError when called as a constructor', function() {
        const error = new OperationalError('Test error');
        assert(error instanceof OperationalError, 'error should be instance of OperationalError');
    });

    it('should be an instance of OperationalError when called as a function', function() {
        const error = OperationalError('Test error');
        assert(error instanceof OperationalError, 'error should be instance of OperationalError');
    });

    it('should set name property to OperationalError', function() {
        const error = new OperationalError('Test error');
        assert.strictEqual(error.name, 'OperationalError');
    });

    it('should set message property', function() {
        const error = new OperationalError('Test error');
        assert.strictEqual(error.message, 'Test error');
    });

    it('should set cause property to message', function() {
        const message = 'Test error';
        const error = new OperationalError(message);
        assert.strictEqual(error.cause, message);
    });

    it('should set the OPERATIONAL_ERROR_KEY to true', function() {
        const OPERATIONAL_ERROR_KEY = Symbol('OPERATIONAL_ERROR_KEY');
        const error = new OperationalError('Test error');
        assert.strictEqual(error[OPERATIONAL_ERROR_KEY], true);
    });

    it('should copy message and stack from an Error instance', function() {
        const underlyingError = new Error('Underlying error');
        const error = new OperationalError(underlyingError);
        assert.strictEqual(error.message, 'Underlying error');
        assert.strictEqual(error.stack, underlyingError.stack);
    });

    it('should capture stack trace if message is not an Error instance', function() {
        const error = new OperationalError('Test error');
        assert.ok(error.stack.includes('OperationalError'), 'stack should include OperationalError');
    });

    it('should handle null as message without throwing error', function() {
        const error = new OperationalError(null);
        assert.ok(error);
        assert.strictEqual(error.message, null);
    });

    it('should handle undefined as message without throwing error', function() {
        const error = new OperationalError(undefined);
        assert.ok(error);
        assert.strictEqual(error.message, undefined);
    });

    it('should properly handle a non-string non-error value as message', function() {
        const numberMessage = 42;
        const error = new OperationalError(numberMessage);
        assert.strictEqual(error.message, String(numberMessage));
    });

    it('should be non-enumerable for name and message properties', function() {
        const error = new OperationalError('Test error');
        const propertyNames = Object.keys(error);
        assert.ok(!propertyNames.includes('name'), 'name should not be enumerable');
        assert.ok(!propertyNames.includes('message'), 'message should not be enumerable');
    });

    it('should set default stack trace if captureStackTrace is not available', function() {
        const originalCaptureStackTrace = Error.captureStackTrace;
        Error.captureStackTrace = undefined; // Temporarily remove captureStackTrace
        const error = new OperationalError('Test error');
        assert.ok(error.stack, 'stack should be available');
        Error.captureStackTrace = originalCaptureStackTrace; // Restore
    });

    it('should still create an instance if an empty or complex message is passed', function() {
        const message = { complex: true, key: [1, 2, 3] };
        const error = new OperationalError(message);
        assert.strictEqual(error.message, String(message));
    });

    it('should handle large strings as messages without throwing error', function() {
        const largeMessage = 'a'.repeat(10000);
        const error = new OperationalError(largeMessage);
        assert.strictEqual(error.message, largeMessage);
    });
});