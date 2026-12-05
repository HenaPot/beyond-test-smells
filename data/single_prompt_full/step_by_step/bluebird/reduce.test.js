const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.reduce', function() {
    it('should reduce array of values', function() {
        const input = [1, 2, 3];
        const reducer = (a, b) => a + b;
        return bluebird.reduce(input, reducer, 0)
            .then(result => assert.strictEqual(result, 6));
    });

    it('should reduce array of promises', function() {
        const input = [Promise.resolve(1), Promise.resolve(2), Promise.resolve(3)];
        const reducer = (a, b) => a + b;
        return bluebird.reduce(input, reducer, 10)
            .then(result => assert.strictEqual(result, 16));
    });

    it('should work with promise-returning reducer', function() {
        const input = [1, 2, 3];
        const reducer = (a, b) => Promise.resolve(a + b);
        return bluebird.reduce(input, reducer, 0)
            .then(result => assert.strictEqual(result, 6));
    });

    it('should return initial value for empty array', function() {
        return bluebird.reduce([], (a, b) => a + b, 'empty')
            .then(result => assert.strictEqual(result, 'empty'));
    });

    it('should reject if input promise rejects', function() {
        const input = [Promise.resolve(1), Promise.reject(new Error('fail')), Promise.resolve(3)];
        return bluebird.reduce(input, (a, b) => a + b, 0)
            .then(() => assert.fail('should have rejected'), 
                  err => assert.strictEqual(err.message, 'fail'));
    });

    it('should reject if reducer throws', function() {
        const input = [1, 2, 3];
        const reducer = () => { throw new Error('reducer error'); };
        return bluebird.reduce(input, reducer, 0)
            .then(() => assert.fail('should have rejected'),
                  err => assert.strictEqual(err.message, 'reducer error'));
    });

    it('should work with undefined initialValue', function() {
        const input = ['a', 'b', 'c'];
        return bluebird.reduce(input, (a, b) => (a || '') + b)
            .then(result => assert.strictEqual(result, 'abc'));
    });

    it('should work with non-array iterables', function() {
        const input = new Set([1, 2, 3]);
        return bluebird.reduce(input, (a, b) => a + b, 0)
            .then(result => assert.strictEqual(result, 6));
    });

    it('should reject if input is not iterable', function() {
        return bluebird.reduce(123, (a, b) => a + b, 0)
            .then(() => assert.fail('should have rejected'),
                  err => assert(err instanceof TypeError));
    });

    it('should process items in order', function() {
        const results = [];
        const input = [1, Promise.resolve(2), 3];
        const reducer = (a, b) => {
            results.push(b);
            return a + b;
        };
        return bluebird.reduce(input, reducer, 0)
            .then(() => assert.deepStrictEqual(results, [1, 2, 3]));
    });
});
