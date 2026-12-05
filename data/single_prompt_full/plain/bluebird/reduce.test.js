const bluebird = require('bluebird');
const assert = require('assert');

describe('bluebird.reduce', function() {
    it('should reduce an array of values with async function', function() {
        const values = [1, 2, 3, 4];
        const sumReducer = (total, current) => bluebird.delay(10).then(() => total + current);

        return bluebird.reduce(values, sumReducer, 0)
            .then(result => {
                assert.strictEqual(result, 10);
            });
    });

    it('should work with an empty array and return initial value', function() {
        const values = [];
        const sumReducer = (total, current) => total + current;

        return bluebird.reduce(values, sumReducer, 42)
            .then(result => {
                assert.strictEqual(result, 42);
            });
    });

    it('should use first item as initial value if none provided', function() {
        const values = [10, 20, 30];
        const sumReducer = (total, current) => total + current;

        return bluebird.reduce(values, sumReducer)
            .then(result => {
                assert.strictEqual(result, 60);
            });
    });

    it('should handle promise values in the array', function() {
        const values = [
            bluebird.delay(10).thenReturn(1),
            bluebird.delay(20).thenReturn(2),
            bluebird.delay(30).thenReturn(3)
        ];
        const sumReducer = (total, current) => total + current;

        return bluebird.reduce(values, sumReducer, 0)
            .then(result => {
                assert.strictEqual(result, 6);
            });
    });

    it('should propagate errors from the reducer function', function() {
        const values = [1, 2, 3];
        const errorReducer = () => bluebird.reject(new Error('Reducer failed'));

        return bluebird.reduce(values, errorReducer, 0)
            .then(() => assert.fail('Should have rejected'))
            .catch(err => {
                assert.strictEqual(err.message, 'Reducer failed');
            });
    });

    it('should propagate errors from promise values', function() {
        const values = [
            bluebird.resolve(1),
            bluebird.reject(new Error('Value failed'))
        ];
        const sumReducer = (total, current) => total + current;

        return bluebird.reduce(values, sumReducer, 0)
            .then(() => assert.fail('Should have rejected'))
            .catch(err => {
                assert.strictEqual(err.message, 'Value failed');
            });
    });

    it('should work with the _each option', function() {
        const values = [1, 2, 3, 4];
        const sumReducer = (total, current) => total + current;
        const _each = (value, index, length) => {
            assert.strictEqual(index + 1, value);
            assert.strictEqual(length, 4);
        };

        return bluebird.reduce(values, sumReducer, 0, _each)
            .then(result => {
                assert.strictEqual(result, 10);
            });
    });
});
