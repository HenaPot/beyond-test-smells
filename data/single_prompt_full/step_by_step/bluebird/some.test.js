const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.some', function() {
    it('should resolve when exactly howMany promises resolve', function(done) {
        const promises = [
            Promise.resolve(1),
            Promise.reject(new Error('rejected')),
            Promise.resolve(3)
        ];
        
        bluebird.some(promises, 2)
            .then(results => {
                assert.deepStrictEqual(results, [1, 3]);
                done();
            })
            .catch(done);
    });

    it('should resolve with values in original order', function(done) {
        const fast = new Promise(resolve => setTimeout(() => resolve(2), 20));
        const slow = new Promise(resolve => setTimeout(() => resolve(1), 10));
        
        bluebird.some([slow, fast], 2)
            .then(results => {
                assert.deepStrictEqual(results, [1, 2]);
                done();
            })
            .catch(done);
    });

    it('should reject when too many promises reject', function(done) {
        const promises = [
            Promise.reject(new Error('rejected1')),
            Promise.reject(new Error('rejected2')),
            Promise.resolve(1)
        ];
        
        bluebird.some(promises, 2)
            .then(() => done(new Error('Should have rejected')))
            .catch(err => {
                assert(err instanceof Error);
                done();
            });
    });

    it('should handle non-promise values in input', function(done) {
        bluebird.some([1, Promise.resolve(2), 3], 3)
            .then(results => {
                assert.deepStrictEqual(results, [1, 2, 3]);
                done();
            })
            .catch(done);
    });

    it('should reject with empty array when howMany is 0', function(done) {
        bluebird.some([Promise.resolve(1)], 0)
            .then(results => {
                assert.deepStrictEqual(results, []);
                done();
            })
            .catch(done);
    });

    it('should reject when howMany > promises.length', function(done) {
        bluebird.some([Promise.resolve(1)], 2)
            .then(() => done(new Error('Should have rejected')))
            .catch(err => {
                assert(err instanceof Error);
                done();
            });
    });

    it('should throw for non-array inputs', function() {
        assert.throws(() => bluebird.some({}, 1), TypeError);
    });

    it('should throw for negative howMany', function() {
        assert.throws(() => bluebird.some([], -1), TypeError);
    });

    it('should reject immediately for empty array when howMany > 0', function(done) {
        bluebird.some([], 1)
            .then(() => done(new Error('Should have rejected')))
            .catch(err => {
                assert(err instanceof Error);
                done();
            });
    });
});
