const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.filter', function() {
    it('should filter sync values', function() {
        const input = [1, 2, 3, 4];
        return bluebird.filter(input, x => x % 2 === 0)
            .then(result => assert.deepStrictEqual(result, [2, 4]));
    });

    it('should filter promises', function() {
        const input = [Promise.resolve(1), Promise.resolve(2), Promise.resolve(3)];
        return bluebird.filter(input, x => x > 1)
            .then(result => assert.deepStrictEqual(result, [2, 3]));
    });

    it('should handle mixed sync/async values', function() {
        const input = [1, Promise.resolve(2), 3, Promise.resolve(4)];
        return bluebird.filter(input, x => x % 2 === 0)
            .then(result => assert.deepStrictEqual(result, [2, 4]));
    });

    it('should respect concurrency limit', function() {
        const input = [1, 2, 3, 4];
        let concurrent = 0;
        let maxConcurrent = 0;

        return bluebird.filter(input, x => {
            concurrent++;
            maxConcurrent = Math.max(maxConcurrent, concurrent);
            return new Promise(resolve => {
                setTimeout(() => {
                    concurrent--;
                    resolve(x % 2 === 0);
                }, 10);
            });
        }, {concurrency: 2}).then(() => {
            assert.strictEqual(maxConcurrent, 2);
        });
    });

    it('should return empty array for empty input', function() {
        return bluebird.filter([], () => true)
            .then(result => assert.deepStrictEqual(result, []));
    });

    it('should reject if input is not an array', function() {
        return bluebird.filter({}, () => true)
            .then(() => assert.fail('should have rejected'), 
                  err => assert(err instanceof TypeError));
    });

    it('should propagate predicate errors', function() {
        const input = [1, 2, 3];
        const error = new Error('test');
        return bluebird.filter(input, x => {
            if (x === 2) throw error;
            return true;
        }).then(() => assert.fail('should have rejected'),
               err => assert.strictEqual(err, error));
    });

    it('should handle sparse arrays', function() {
        const input = [1,,3,,5]; // eslint-disable-line no-sparse-arrays
        return bluebird.filter(input, x => x !== undefined)
            .then(result => assert.deepStrictEqual(result, [1, 3, 5]));
    });

    it('should work with async predicates', function() {
        const input = [1, 2, 3];
        return bluebird.filter(input, x => Promise.resolve(x > 1))
            .then(result => assert.deepStrictEqual(result, [2, 3]));
    });
});
