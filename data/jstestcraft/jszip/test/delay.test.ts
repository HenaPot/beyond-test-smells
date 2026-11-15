// Importing necessary modules
const assert = require('assert');
const path = require('path');

// Importing the function to test
const utils = require('/UT/dataset/jszip/lib/utils.js');

// Mocha test suite
describe('utils.delay', function() {
    it('should call the callback with provided arguments and context', function(done) {
        const context = { value: 'test' };
        const args = [1, 2, 3];
        const callback = function(a, b, c) {
            assert.strictEqual(this, context);
            assert.strictEqual(a, 1);
            assert.strictEqual(b, 2);
            assert.strictEqual(c, 3);
            done();
        };
        utils.delay(callback, args, context);
    });

    it('should call the callback with no context if context is not provided', function(done) {
        const args = [4, 5, 6];
        const callback = function(a, b, c) {
            assert.strictEqual(this, null);
            assert.strictEqual(a, 4);
            assert.strictEqual(b, 5);
            assert.strictEqual(c, 6);
            done();
        };
        utils.delay(callback, args);
    });

    it('should call the callback with an empty array if args is not provided', function(done) {
        const callback = function() {
            assert.strictEqual(arguments.length, 0);
            done();
        };
        utils.delay(callback, null, null);
    });

    it('should handle empty callback, args and self properly', function(done) {
        const callback = function() {
            assert.ok(true, 'Callback should be invoked even if no args or self provided');
            done();
        };
        utils.delay(callback);
    });

    it('should execute callback asynchronously', function(done) {
        let asyncCheck = false;
        utils.delay(function() {
            assert.strictEqual(asyncCheck, true, 'Callback should execute asynchronously');
            done();
        });

        asyncCheck = true;
    });
});