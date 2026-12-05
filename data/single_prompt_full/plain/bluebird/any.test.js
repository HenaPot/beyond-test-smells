const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.any', function() {
    it('should resolve with the first fulfilled promise', async function() {
        const promises = [
            bluebird.delay(30).then(() => 'first'),
            bluebird.delay(10).then(() => 'second'),
            bluebird.delay(20).then(() => { throw new Error('rejected'); })
        ];
        
        const result = await bluebird.any(promises);
        assert.strictEqual(result, 'second');
    });

    it('should reject with AggregateError if all promises reject', async function() {
        const promises = [
            bluebird.delay(10).then(() => { throw new Error('error1'); }),
            bluebird.delay(20).then(() => { throw new Error('error2'); }),
            bluebird.delay(30).then(() => { throw new Error('error3'); })
        ];
        
        try {
            await bluebird.any(promises);
            assert.fail('Should have rejected');
        } catch (error) {
            assert(error instanceof AggregateError);
            assert.strictEqual(error.errors.length, 3);
            assert(error.errors[0] instanceof Error);
            assert(error.errors[1] instanceof Error);
            assert(error.errors[2] instanceof Error);
        }
    });

    it('should work with non-promise values', async function() {
        const promises = [
            'immediate value',
            bluebird.delay(10).then(() => 'delayed value')
        ];
        
        const result = await bluebird.any(promises);
        assert.strictEqual(result, 'immediate value');
    });

    it('should reject immediately if empty array is passed', async function() {
        try {
            await bluebird.any([]);
            assert.fail('Should have rejected');
        } catch (error) {
            assert(error instanceof Error);
            assert.strictEqual(error.message, 'No promises passed to any');
        }
    });

    it('should handle a mix of fulfilled and rejected promises', async function() {
        const promises = [
            bluebird.delay(30).then(() => 'last'),
            bluebird.delay(10).then(() => { throw new Error('early error'); }),
            bluebird.delay(20).then(() => 'middle')
        ];
        
        const result = await bluebird.any(promises);
        assert.strictEqual(result, 'middle');
    });
});
