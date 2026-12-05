const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.race', function() {
    it('should resolve with first resolving promise', function() {
        const promises = [
            bluebird.delay(30).then(() => 'first'),
            bluebird.delay(10).then(() => 'second'),
            bluebird.delay(20).then(() => 'third')
        ];

        return bluebird.race(promises).then((result) => {
            assert.strictEqual(result, 'second');
        });
    });

    it('should reject with first rejecting promise', function() {
        const error = new Error('First error');
        const promises = [
            bluebird.delay(30).then(() => 'first'),
            bluebird.delay(10).then(() => { throw error; }),
            bluebird.delay(20).then(() => 'third')
        ];

        return bluebird.race(promises).catch((err) => {
            assert.strictEqual(err, error);
        });
    });

    it('should handle non-promise values', function() {
        const promises = [
            'immediate',
            bluebird.delay(10).then(() => 'delayed')
        ];

        return bluebird.race(promises).then((result) => {
            assert.strictEqual(result, 'immediate');
        });
    });

    it('should handle mixed promises and non-promises', function() {
        const promises = [
            bluebird.delay(20).then(() => 'delayed'),
            'immediate',
            bluebird.delay(10).then(() => 'middle')
        ];

        return bluebird.race(promises).then((result) => {
            assert.strictEqual(result, 'immediate');
        });
    });

    it('should handle empty array (never settles)', function(done) {
        const promises = [];
        let settled = false;

        bluebird.race(promises)
            .then(() => { settled = true; })
            .catch(() => { settled = true; });

        setTimeout(() => {
            assert.strictEqual(settled, false);
            done();
        }, 50);
    });

    it('should throw when given non-array input', function() {
        assert.throws(() => {
            bluebird.race({});
        }, TypeError);
    });

    it('should handle array with single promise', function() {
        const promise = bluebird.resolve('single');
        return bluebird.race([promise]).then((result) => {
            assert.strictEqual(result, 'single');
        });
    });

    it('should handle array with single rejecting promise', function() {
        const error = new Error('Single error');
        const promise = bluebird.reject(error);
        return bluebird.race([promise]).catch((err) => {
            assert.strictEqual(err, error);
        });
    });
});
