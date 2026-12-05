const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.bind', function() {
    it('should bind the correct thisArg to the resolved promise', function(done) {
        const thisArg = { value: 42 };
        const testValue = 'test';
        
        const boundPromise = bluebird.bind(thisArg, testValue);
        
        boundPromise.then(function(value) {
            assert.strictEqual(value, testValue);
            assert.strictEqual(this.value, 42);
            done();
        }).catch(done);
    });

    it('should work with undefined thisArg', function(done) {
        const testValue = 'test';
        
        const boundPromise = bluebird.bind(undefined, testValue);
        
        boundPromise.then(function(value) {
            assert.strictEqual(value, testValue);
            // In non-strict mode, this would be global/window
            // In strict mode it would be undefined
            // Bluebird makes it undefined in this case
            assert.strictEqual(this, undefined);
            done();
        }).catch(done);
    });

    it('should work with null thisArg', function(done) {
        const testValue = 'test';
        
        const boundPromise = bluebird.bind(null, testValue);
        
        boundPromise.then(function(value) {
            assert.strictEqual(value, testValue);
            assert.strictEqual(this, null);
            done();
        }).catch(done);
    });

    it('should work with primitive values as thisArg', function(done) {
        const testValue = 'test';
        
        const boundPromise = bluebird.bind(123, testValue);
        
        boundPromise.then(function(value) {
            assert.strictEqual(value, testValue);
            assert.strictEqual(this, 123);
            done();
        }).catch(done);
    });

    it('should work with promise as value', function(done) {
        const thisArg = { value: 42 };
        const innerPromise = Promise.resolve('inner');
        
        const boundPromise = bluebird.bind(thisArg, innerPromise);
        
        boundPromise.then(function(value) {
            assert.strictEqual(value, 'inner');
            assert.strictEqual(this.value, 42);
            done();
        }).catch(done);
    });

    it('should reject if the input promise rejects', function(done) {
        const thisArg = { value: 42 };
        const error = new Error('test error');
        const rejectingPromise = Promise.reject(error);
        
        const boundPromise = bluebird.bind(thisArg, rejectingPromise);
        
        boundPromise.then(function() {
            done(new Error('Should not resolve'));
        }).catch(function(err) {
            assert.strictEqual(err, error);
            done();
        });
    });
});
