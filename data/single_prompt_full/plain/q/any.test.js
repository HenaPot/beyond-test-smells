const assert = require('assert');
const q = require('q');

describe('q.any', function() {
    it('should resolve with the first fulfilled promise', function(done) {
        const promises = [
            q.reject(new Error('first error')),
            q.delay(100).then(() => 'success'),
            q.reject(new Error('second error'))
        ];

        q.any(promises).then(function(result) {
            assert.strictEqual(result, 'success');
            done();
        }).catch(done);
    });

    it('should reject when all promises are rejected', function(done) {
        const promises = [
            q.reject(new Error('error 1')),
            q.reject(new Error('error 2')),
            q.reject(new Error('error 3'))
        ];

        q.any(promises).then(function() {
            done(new Error('Should not resolve'));
        }).catch(function(err) {
            assert(err instanceof Error);
            assert(err.message.includes("Q can't get fulfillment value from any promise"));
            assert(err.message.includes("error 3")); // Last error message
            done();
        });
    });

    it('should immediately resolve with undefined for empty array', function(done) {
        q.any([]).then(function(result) {
            assert.strictEqual(result, undefined);
            done();
        }).catch(done);
    });

    it('should support progress notifications', function(done) {
        const deferred1 = q.defer();
        const deferred2 = q.defer();
        const promises = [deferred1.promise, deferred2.promise];
        
        const progressValues = [];
        q.any(promises).progress(function(progress) {
            progressValues.push(progress);
            if (progressValues.length === 2) {
                assert.deepStrictEqual(progressValues, [
                    { index: 0, value: 0.5 },
                    { index: 1, value: 0.75 }
                ]);
                deferred1.resolve('done');
            }
        }).then(function(result) {
            assert.strictEqual(result, 'done');
            done();
        }).catch(done);

        deferred1.notify(0.5);
        deferred2.notify(0.75);
    });

    it('should work with non-promise values', function(done) {
        const promises = [
            q.reject(new Error('error')),
            42,
            'string'
        ];

        q.any(promises).then(function(result) {
            assert.strictEqual(result, 42);
            done();
        }).catch(done);
    });

    it('should preserve the order of resolution when multiple promises fulfill', function(done) {
        // The first fulfilled promise should be the one that resolves
        const fastPromise = q.delay(50).then(() => 'fast');
        const slowPromise = q.delay(100).then(() => 'slow');

        q.any([fastPromise, slowPromise]).then(function(result) {
            assert.strictEqual(result, 'fast');
            done();
        }).catch(done);
    });
});
