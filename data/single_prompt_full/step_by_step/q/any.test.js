const assert = require('assert');
const q = require('q');

describe('q.any', function() {
    it('should resolve with undefined for empty array', function(done) {
        q.any([]).then(function(result) {
            assert.strictEqual(result, undefined);
            done();
        }).catch(done);
    });

    it('should resolve with value of first resolving promise', function(done) {
        const promises = [
            q.reject(new Error('first')),
            q.delay(50).then(() => 'success'),
            q.resolve('fast')
        ];
        
        q.any(promises).then(function(result) {
            assert.strictEqual(result, 'fast');
            done();
        }).catch(done);
    });

    it('should reject if all promises reject', function(done) {
        const promises = [
            q.reject(new Error('error1')),
            q.delay(30).then(() => q.reject(new Error('error2')))
        ];
        
        q.any(promises).then(function() {
            done(new Error('should not resolve'));
        }).catch(function(err) {
            assert(err instanceof Error);
            assert.match(err.message, /Q can't get fulfillment value from any promise/);
            assert.match(err.message, /error2/);
            done();
        });
    });

    it('should handle non-promise values as resolved promises', function(done) {
        q.any([123, 'immediate']).then(function(result) {
            assert.ok(result === 123 || result === 'immediate');
            done();
        }).catch(done);
    });

    it('should forward progress notifications', function(done) {
        const deferred1 = q.defer();
        const deferred2 = q.defer();
        const promises = [deferred1.promise, deferred2.promise];
        const progressEvents = [];

        q.any(promises).then(function() {
            done();
        }).catch(done).progress(function(progress) {
            progressEvents.push(progress);
        });

        deferred1.notify(10);
        deferred2.notify(20);
        deferred1.resolve('done');

        process.nextTick(function() {
            assert.strictEqual(progressEvents.length, 2);
            assert.deepStrictEqual(progressEvents[0], {index: 0, value: 10});
            assert.deepStrictEqual(progressEvents[1], {index: 1, value: 20});
        });
    });

    it('should work with already resolved promises', function(done) {
        const promises = [
            q.resolve('already done'),
            q.delay(10).then(() => 'slow')
        ];
        
        q.any(promises).then(function(result) {
            assert.strictEqual(result, 'already done');
            done();
        }).catch(done);
    });
});
