const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.race', function() {
    it('should resolve with the first fulfilled promise', async function() {
        const fast = bluebird.delay(50).then(() => 'fast');
        const slow = bluebird.delay(100).then(() => 'slow');
        
        const result = await bluebird.race([fast, slow]);
        assert.strictEqual(result, 'fast');
    });

    it('should reject with the first rejection if it occurs before any fulfillment', async function() {
        const error = new Error('rejected');
        const rejected = bluebird.delay(50).then(() => { throw error; });
        const slowResolve = bluebird.delay(100).then(() => 'slow');
        
        try {
            await bluebird.race([rejected, slowResolve]);
            assert.fail('Should have rejected');
        } catch (err) {
            assert.strictEqual(err, error);
        }
    });

    it('should work with non-promise values', async function() {
        const immediate = 'immediate';
        const slow = bluebird.delay(100).then(() => 'slow');
        
        const result = await bluebird.race([immediate, slow]);
        assert.strictEqual(result, 'immediate');
    });

    it('should handle empty array by never settling', function(done) {
        let settled = false;
        
        bluebird.race([])
            .then(() => settled = true)
            .catch(() => settled = true);
        
        setTimeout(() => {
            assert.strictEqual(settled, false);
            done();
        }, 50);
    });

    it('should maintain the order when multiple promises resolve quickly', async function() {
        const p1 = bluebird.resolve('first');
        const p2 = bluebird.resolve('second');
        
        const result = await bluebird.race([p1, p2]);
        // Whichever is in the first array position should win
        assert.strictEqual(result, 'first');
    });

    it('should handle a mix of promises and values correctly', async function() {
        const immediate = 'immediate';
        const fast = bluebird.delay(10).then(() => 'fast');
        const slow = bluebird.delay(100).then(() => 'slow');
        
        const result = await bluebird.race([slow, immediate, fast]);
        assert.strictEqual(result, 'immediate');
    });
});
