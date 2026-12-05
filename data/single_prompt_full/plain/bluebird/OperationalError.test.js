const assert = require('assert');
const bluebird = require('bluebird');

describe('bluebird.OperationalError', function() {
    it('should create an instance with message string', function() {
        const message = 'Test error message';
        const error = new bluebird.OperationalError(message);

        assert.strictEqual(error.name, 'OperationalError');
        assert.strictEqual(error.message, message);
        assert.strictEqual(error.cause, message);
        assert.strictEqual(error.isOperational, true);
        assert.ok(error.stack);
        assert.ok(error instanceof bluebird.OperationalError);
    });

    it('should create an instance when called without new', function() {
        const message = 'Test error message';
        const error = bluebird.OperationalError(message);

        assert.strictEqual(error.name, 'OperationalError');
        assert.strictEqual(error.message, message);
        assert.ok(error instanceof bluebird.OperationalError);
    });

    it('should handle Error object as message', function() {
        const originalError = new Error('Original error');
        originalError.stack = 'Custom stack trace';
        const error = new bluebird.OperationalError(originalError);

        assert.strictEqual(error.name, 'OperationalError');
        assert.strictEqual(error.message, originalError.message);
        assert.strictEqual(error.stack, originalError.stack);
        assert.strictEqual(error.cause, originalError);
        assert.strictEqual(error.isOperational, true);
    });

    it('should have non-enumerable properties', function() {
        const error = new bluebird.OperationalError('Test');
        const descriptorName = Object.getOwnPropertyDescriptor(error, 'name');
        const descriptorMessage = Object.getOwnPropertyDescriptor(error, 'message');

        assert.strictEqual(descriptorName.enumerable, false);
        assert.strictEqual(descriptorMessage.enumerable, false);
    });

    it('should capture stack trace when Error.captureStackTrace exists', function() {
        const originalCaptureStackTrace = Error.captureStackTrace;
        let captureCalled = false;
        
        // Mock captureStackTrace
        Error.captureStackTrace = function(obj) {
            captureCalled = true;
            originalCaptureStackTrace.apply(Error, arguments);
        };

        const error = new bluebird.OperationalError('Test');
        assert.strictEqual(captureCalled, true);
        
        // Restore original
        Error.captureStackTrace = originalCaptureStackTrace;
    });

    it('should set isOperational to true', function() {
        const error = new bluebird.OperationalError('Test');
        assert.strictEqual(error.isOperational, true);
    });
});
