const assert = require('assert');
const bluebird = require('bluebird');
const util = require('util');

describe('bluebird.promisify', function() {
    it('should throw TypeError when input is not a function', function() {
        assert.throws(
            () => bluebird.promisify(null),
            {
                name: 'TypeError',
                message: 'expecting a function but got null'
            }
        );

        assert.throws(
            () => bluebird.promisify('not a function'),
            {
                name: 'TypeError',
                message: 'expecting a function but got string'
            }
        );
    });

    it('should return the same function if already promisified', function() {
        function testFn() {}
        const promisified = bluebird.promisify(testFn);
        const result = bluebird.promisify(promisified);
        assert.strictEqual(result, promisified);
    });

    it('should promisify a callback-style function', async function() {
        function callbackFn(arg, cb) {
            process.nextTick(() => cb(null, arg.toUpperCase()));
        }

        const promisified = bluebird.promisify(callbackFn);
        const result = await promisified('test');
        assert.strictEqual(result, 'TEST');
    });

    it('should respect context option', async function() {
        const obj = {
            value: 'test',
            callbackFn: function(cb) {
                process.nextTick(() => cb(null, this.value.toUpperCase()));
            }
        };

        const promisified = bluebird.promisify(obj.callbackFn, { context: obj });
        const result = await promisified();
        assert.strictEqual(result, 'TEST');
    });

    it('should support multiArgs option', async function() {
        function multiCallbackFn(cb) {
            process.nextTick(() => cb(null, 'a', 'b', 'c'));
        }

        const promisified = bluebird.promisify(multiCallbackFn, { multiArgs: true });
        const results = await promisified();
        assert.deepStrictEqual(results, ['a', 'b', 'c']);
    });

    it('should copy descriptors from original function', function() {
        function testFn() {}
        testFn.prop = 'value';
        testFn.anotherProp = 123;
        Object.defineProperty(testFn, 'readOnlyProp', {
            value: 'readOnly',
            writable: false
        });

        const promisified = bluebird.promisify(testFn);
        assert.strictEqual(promisified.prop, 'value');
        assert.strictEqual(promisified.anotherProp, 123);
        assert.strictEqual(promisified.readOnlyProp, 'readOnly');
        assert.throws(() => { promisified.readOnlyProp = 'new'; }, TypeError);
    });
});
