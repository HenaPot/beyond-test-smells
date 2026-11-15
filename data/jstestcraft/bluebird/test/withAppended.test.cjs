// Import necessary modules
const assert = require('assert');
const withAppended = require('/UT/dataset/bluebird/src/util').withAppended;

// Mocha test suite for withAppended function
describe('withAppended', function () {

    it('should append a non-null, non-undefined appendee to a non-empty target array', function () {
        const target = [1, 2, 3];
        const appendee = 4;
        const result = withAppended(target, appendee);
        
        assert.deepStrictEqual(result, [1, 2, 3, 4]);
    });

    it('should append a non-null, non-undefined appendee to an empty target array', function () {
        const target = [];
        const appendee = 1;
        const result = withAppended(target, appendee);
        
        assert.deepStrictEqual(result, [1]);
    });

    it('should handle appending null as appendee', function () {
        const target = [1, 2];
        const appendee = null;
        const result = withAppended(target, appendee);
        
        assert.deepStrictEqual(result, [1, 2, null]);
    });

    it('should handle appending undefined as appendee', function () {
        const target = [1, 2];
        const appendee = undefined;
        const result = withAppended(target, appendee);
        
        assert.deepStrictEqual(result, [1, 2, undefined]);
    });

    it('should handle appending NaN as appendee', function () {
        const target = [1, 2];
        const appendee = NaN;
        const result = withAppended(target, appendee);

        assert.strictEqual(isNaN(result[2]), true);
    });

    it('should handle appending a large number as appendee', function () {
        const target = [1];
        const appendee = Number.MAX_SAFE_INTEGER;
        const result = withAppended(target, appendee);
        
        assert.deepStrictEqual(result, [1, Number.MAX_SAFE_INTEGER]);
    });

    it('should handle appending a negative number as appendee', function () {
        const target = [0];
        const appendee = -1;
        const result = withAppended(target, appendee);
        
        assert.deepStrictEqual(result, [0, -1]);
    });

    it('should not mutate the original target array', function () {
        const target = [1, 2, 3];
        const appendee = 4;
        const originalTarget = target.slice();
        withAppended(target, appendee);

        assert.deepStrictEqual(target, originalTarget);
    });

    it('should handle appending a complex object as appendee', function () {
        const target = [{}];
        const appendee = { key: 'value' };
        const result = withAppended(target, appendee);

        assert.deepStrictEqual(result, [{}, { key: 'value' }]);
    });

    it('should handle appending an array as appendee', function () {
        const target = [1];
        const appendee = [2, 3];
        const result = withAppended(target, appendee);

        assert.deepStrictEqual(result, [1, [2, 3]]);
    });
});