const assert = require('assert');
const Promise = require('bluebird'); // Assuming bluebird is the promise library in use
const util = require('/UT/dataset/bluebird/src/util'); // Adjust util import as needed
const race = require('/UT/dataset/bluebird/src/race');
const INTERNAL = require('/UT/dataset/bluebird/src/internal'); // Adjust internal import if necessary

describe('race', function() {
    it('should return a promise', function() {
        const result = race([]);
        assert(result instanceof Promise);
    });

    it('should resolve with the first fulfilled promise', async function() {
        const promises = [Promise.delay(100).then(() => 2), Promise.resolve(1)];
        const result = await race(promises);
        assert.strictEqual(result, 1);
    });

    it('should reject with the first rejected promise', async function() {
        const promises = [Promise.delay(100).then(() => { throw new Error('Fail'); }), Promise.reject(new Error('Reject'))];
        try {
            await race(promises);
            assert.fail('Expected promise to be rejected');
        } catch (err) {
            assert.strictEqual(err.message, 'Reject');
        }
    });

    it('should handle non-array inputs that can be converted to a promise', function() {
        const promiseLike = {
            then: function(resolve) { resolve(42); }
        };
        return race(promiseLike).then(result => assert.strictEqual(result, 42));
    });

    it('should handle array-like inputs', async function() {
        const arrayLike = {
            0: Promise.resolve(1),
            length: 1
        };
        const result = await race(arrayLike);
        assert.strictEqual(result, 1);
    });

    it('should return a forever pending promise when given an empty array', function() {
        const result = race([]);
        let resolved = false;
        result.then(() => resolved = true);
        setTimeout(() => assert.strictEqual(resolved, false), 50);
    });

    it('should propagate from parent promise if provided', function() {
        const parent = new Promise(() => {});
        parent._propagateFrom = function(other, flags) {
            assert.strictEqual(flags, PROPAGATE_ALL);
        };
        race([], parent);
    });

    it('should reject when util.asArray returns null', function() {
        const invalidInput = {};
        util.asArray = function() { return null; };
        try {
            race(invalidInput);
            assert.fail('Expected race to throw');
        } catch (err) {
            assert.strictEqual(err.message, COLLECTION_ERROR + util.classString(invalidInput));
        }
    });

    it('should handle undefined values in array correctly', async function() {
        const promises = [Promise.resolve(1), undefined, Promise.resolve(2)];
        const result = await race(promises);
        assert.strictEqual(result, 1);
    });

    it('should handle promises with non-existent indices', function() {
        const promises = [];
        promises[1] = Promise.resolve(2);
        return race(promises).then(result => assert.strictEqual(result, 2));
    });

    it('should handle infinity and NaN as promises', async function() {
        const promises = [Promise.resolve(Infinity), Promise.resolve(NaN)];
        const result = await race(promises);
        assert.strictEqual(result, Infinity);
    });
});