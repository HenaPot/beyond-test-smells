// Import the required modules
const assert = require('assert');
const deepMergeArrays = require('/UT/dataset/eslint/lib/shared/deep-merge-arrays');
const sinon = require('sinon');

describe('deepMergeArrays', function() {
    let deepMergeObjectsStub;

    beforeEach(function() {
        // Stub deepMergeObjects to isolate tests
        deepMergeObjectsStub = sinon.stub(global, 'deepMergeObjects').callsFake((a, b) => {
            if (Array.isArray(a) && Array.isArray(b)) {
                return [...a, ...b];
            }
            return b !== undefined ? b : a;
        });
    });

    afterEach(function() {
        // Restore the original function
        sinon.restore();
    });

    it('should return the second array if the first is null or undefined', function() {
        assert.deepStrictEqual(deepMergeArrays(null, [1, 2, 3]), [1, 2, 3]);
        assert.deepStrictEqual(deepMergeArrays(undefined, [1, 2, 3]), [1, 2, 3]);
    });

    it('should return the first array if the second is null or undefined', function() {
        assert.deepStrictEqual(deepMergeArrays([1, 2, 3], null), [1, 2, 3]);
        assert.deepStrictEqual(deepMergeArrays([1, 2, 3], undefined), [1, 2, 3]);
    });

    it('should return an empty array if both inputs are null or undefined', function() {
        assert.deepStrictEqual(deepMergeArrays(null, null), []);
        assert.deepStrictEqual(deepMergeArrays(undefined, undefined), []);
    });

    it('should merge arrays of equal length', function() {
        assert.deepStrictEqual(deepMergeArrays([1, 2], [3, 4]), [3, 4]);
    });

    it('should merge arrays where the first is longer than the second', function() {
        assert.deepStrictEqual(deepMergeArrays([1, 2, 3], [4, 5]), [4, 5, 3]);
    });

    it('should merge arrays where the second is longer than the first', function() {
        assert.deepStrictEqual(deepMergeArrays([1, 2], [3, 4, 5]), [3, 4, 5]);
    });

    it('should handle empty arrays', function() {
        assert.deepStrictEqual(deepMergeArrays([], []), []);
        assert.deepStrictEqual(deepMergeArrays([1, 2, 3], []), [1, 2, 3]);
        assert.deepStrictEqual(deepMergeArrays([], [4, 5, 6]), [4, 5, 6]);
    });

    it('should handle deep merging via deepMergeObjects', function() {
        deepMergeArrays([{ a: 1 }, { b: 2 }], [{ b: 3 }, { c: 4 }]);
        assert.strictEqual(deepMergeObjectsStub.callCount, 2);
        assert(deepMergeObjectsStub.calledWith({ a: 1 }, { b: 3 }));
        assert(deepMergeObjectsStub.calledWith({ b: 2 }, { c: 4 }));
    });

    it('should handle different types within arrays', function() {
        assert.deepStrictEqual(deepMergeArrays([1, 'a', null], ['b', 2, {}]), ['b', 2, {}]);
    });

    it('should handle large inputs and stress test performance', function() {
        const array1 = Array.from({ length: 10000 }, (_, i) => i);
        const array2 = Array.from({ length: 10000 }, (_, i) => i * 2);
        
        const result = deepMergeArrays(array1, array2);
        
        assert.strictEqual(result.length, 10000);
        assert.strictEqual(result[0], 0);
        assert.strictEqual(result[9999], 19998);
    });
});