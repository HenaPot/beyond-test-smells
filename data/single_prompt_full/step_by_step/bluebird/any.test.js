const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.any', function() {
    it('should resolve with first resolved promise', function() {
        const promises = [
            bluebird.delay(30).then(() => 'first'),
            bluebird.delay(10).then(() => 'second'),
            bluebird.delay(20).then(() => 'third')
        ];
        return bluebird.any(promises).then((result) => {
            assert.strictEqual(result, 'second');
        });
    });

    it('should reject with AggregateError when all promises reject', function() {
        const promises = [
            bluebird.reject(new Error('error1')),
            bluebird.reject(new Error('error2'))
        ];
        return bluebird.any(promises).catch((err) => {
            assert(err instanceof AggregateError);
            assert.strictEqual(err.errors.length, 2);
            assert.strictEqual(err.errors[0].message, 'error1');
            assert.strictEqual(err.errors[1].message, 'error2');
        });
    });

    it('should resolve with first resolved value even when some reject', function() {
        const promises = [
            bluebird.reject(new Error('error1')),
            bluebird.delay(10).then(() => 'success'),
            bluebird.reject(new Error('error2'))
        ];
        return bluebird.any(promises).then((result) => {
            assert.strictEqual(result, 'success');
        });
    });

    it('should reject when input is empty', function() {
        return bluebird.any([]).catch((err) => {
            assert(err instanceof AggregateError);
            assert.strictEqual(err.errors.length, 0);
        });
    });

    it('should reject when input is not iterable', function() {
        return bluebird.any(null).catch((err) => {
            assert(err instanceof TypeError);
        });
    });

    it('should work with non-promise values', function() {
        const values = [
            'immediate value',
            bluebird.delay(10).then(() => 'delayed value')
        ];
        return bluebird.any(values).then((result) => {
            assert.strictEqual(result, 'immediate value');
        });
    });

    it('should work with single promise (not in array)', function() {
        const promise = bluebird.delay(10).then(() => 'single');
        return bluebird.any(promise).then((result) => {
            assert.strictEqual(result, 'single');
        });
    });
});
