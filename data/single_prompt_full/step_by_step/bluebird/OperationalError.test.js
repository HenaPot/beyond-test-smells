const assert = require('assert');
const bluebird = require('bluebird');
const OperationalError = bluebird.OperationalError;

describe('bluebird.OperationalError', function() {
    it('should create instance with or without new', function() {
        const withNew = new OperationalError('test');
        const withoutNew = OperationalError('test');
        
        assert.ok(withNew instanceof OperationalError);
        assert.ok(withoutNew instanceof OperationalError);
    });

    it('should set correct properties for string message', function() {
        const message = 'Test error';
        const err = new OperationalError(message);
        
        assert.strictEqual(err.name, 'OperationalError');
        assert.strictEqual(err.message, message);
        assert.strictEqual(err.cause, message);
        assert.strictEqual(err.isOperational, true);
    });

    it('should handle Error object as message', function() {
        const originalError = new Error('Original error');
        const err = new OperationalError(originalError);
        
        assert.strictEqual(err.message, originalError.message);
        assert.strictEqual(err.stack, originalError.stack);
        assert.strictEqual(err.cause, originalError);
    });

    it('should make name and message non-enumerable', function() {
        const err = new OperationalError('test');
        const descriptors = Object.getOwnPropertyDescriptors(err);
        
        assert.strictEqual(descriptors.name.enumerable, false);
        assert.strictEqual(descriptors.message.enumerable, false);
        // Verify other properties are enumerable
        assert.strictEqual(descriptors.cause.enumerable, true);
        assert.strictEqual(descriptors.isOperational.enumerable, true);
    });

    it('should capture stack trace when not given an Error', function() {
        const err = new OperationalError('test');
        assert.ok(typeof err.stack === 'string');
        assert.ok(err.stack.includes('OperationalError'));
    });

    it('should handle empty string message', function() {
        const err = new OperationalError('');
        assert.strictEqual(err.message, '');
        assert.strictEqual(err.cause, '');
    });

    it('should handle undefined message', function() {
        const err = new OperationalError();
        assert.strictEqual(err.message, undefined);
        assert.strictEqual(err.cause, undefined);
    });

    it('should handle non-string, non-Error message', function() {
        const message = { key: 'value' };
        const err = new OperationalError(message);
        
        assert.strictEqual(err.message, undefined); // Because we don't set message for non-Error objects
        assert.strictEqual(err.cause, message);
    });
});
