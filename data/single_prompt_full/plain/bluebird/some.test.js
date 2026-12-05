const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.some', function() {
    it('should resolve with the first n fulfilled promises', function() {
        const promises = [
            bluebird.delay(30).then(() => 'a'),
            bluebird.delay(10).then(() => 'b'),
            bluebird.delay(20).then(() => 'c'),
            bluebird.delay(40).then(() => { throw new Error('rejected') })
        ];

        return bluebird.some(promises, 2)
            .then((results) => {
                assert.deepStrictEqual(results.sort(), ['b', 'c']);
            });
    });

    it('should reject if not enough promises fulfill', function() {
        const promises = [
            bluebird.delay(10).then(() => 'a'),
            bluebird.delay(20).then(() => { throw new Error('rejected1') }),
            bluebird.delay(30).then(() => { throw new Error('rejected2') })
        ];

        return bluebird.some(promises, 2)
            .then(() => {
                assert.fail('Should not reach here');
            })
            .catch((err) => {
                assert(err instanceof Error);
                assert.strictEqual(err.message, 'Too many promises rejected');
            });
    });

    it('should work with non-promise values', function() {
        const values = ['a', 'b', 'c', bluebird.delay(10).then(() => 'd')];

        return bluebird.some(values, 3)
            .then((results) => {
                assert.deepStrictEqual(results.sort(), ['a', 'b', 'd']);
            });
    });

    it('should reject immediately if howMany is 0', function() {
        const promises = [
            bluebird.delay(10).then(() => 'a'),
            bluebird.delay(20).then(() => 'b')
        ];

        return bluebird.some(promises, 0)
            .then(() => {
                assert.fail('Should not reach here');
            })
            .catch((err) => {
                assert(err instanceof bluebird.AggregateError);
                assert.strictEqual(err[0].message, 'No promises in the array');
            });
    });

    it('should reject if promises array is empty', function() {
        return bluebird.some([], 1)
            .then(() => {
                assert.fail('Should not reach here');
            })
            .catch((err) => {
                assert(err instanceof bluebird.AggregateError);
                assert.strictEqual(err[0].message, 'No promises in the array');
            });
    });
});
