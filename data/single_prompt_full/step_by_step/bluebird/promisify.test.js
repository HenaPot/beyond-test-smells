const bluebird = require('bluebird');
const assert = require('assert');
const util = require('util');

describe('bluebird.promisify', function() {
    it('should promisify a standard callback function', function() {
        function callbackFn(arg, cb) {
            cb(null, arg * 2);
        }
        const promisified = bluebird.promisify(callbackFn);
        assert.strictEqual(typeof promisified, 'function');
        
        return promisified(5).then(result => {
            assert.strictEqual(result, 10);
        });
    });

    it('should respect context binding', function() {
        const ctx = { value: 42 };
        function callbackFn(cb) {
            cb(null, this.value);
        }
        const promisified = bluebird.promisify(callbackFn, { context: ctx });
        
        return promisified().then(result => {
            assert.strictEqual(result, 42);
        });
    });

    it('should handle multiArgs option', function() {
        function callbackFn(cb) {
            cb(null, 1, 2, 3);
        }
        const promisified = bluebird.promisify(callbackFn, { multiArgs: true });
        
        return promisified().then(results => {
            assert.deepStrictEqual(results, [1, 2, 3]);
        });
    });

    it('should return same function if already promisified', function() {
        function callbackFn(arg, cb) {
            cb(null, arg);
        }
        const promisified1 = bluebird.promisify(callbackFn);
        const promisified2 = bluebird.promisify(promisified1);
        
        assert.strictEqual(promisified1, promisified2);
    });

    it('should throw TypeError for non-function input', function() {
        const nonFunctions = [null, undefined, 42, 'string', {}, []];
        
        nonFunctions.forEach(fn => {
            assert.throws(
                () => bluebird.promisify(fn),
                {
                    name: 'TypeError',
                    message: `expecting a function but got ${util.format(fn)}`
                }
            );
        });
    });

    it('should copy descriptors from original function', function() {
        function callbackFn() {}
        callbackFn.someProperty = 'test';
        const promisified = bluebird.promisify(callbackFn);
        
        assert.strictEqual(promisified.someProperty, 'test');
    });

    it('should use default context if not specified', function() {
        function callbackFn(cb) {
            cb(null, this === undefined);
        }
        const promisified = bluebird.promisify(callbackFn);
        
        return promisified().then(result => {
            assert.strictEqual(result, true);
        });
    });
});
