// test/code-path-segment.test.js
const assert = require('assert');
const CodePathSegment = require('/UT/dataset/eslint/lib/linter/code-path-analysis/code-path-segment.js').default;

describe('CodePathSegment', function () {
    describe('flattenUnusedSegments', function () {
        
        it('should return an empty array when given an empty array', function () {
            const result = CodePathSegment.flattenUnusedSegments([]);
            assert.deepStrictEqual(result, []);
        });

        it('should return segments with no internal.used = false when all are used', function () {
            const segment1 = { internal: { used: true }, allPrevSegments: [] };
            const segment2 = { internal: { used: true }, allPrevSegments: [] };
            const result = CodePathSegment.flattenUnusedSegments([segment1, segment2]);
            assert.deepStrictEqual(result, [segment1, segment2]);
        });

        it('should return previous segments when segment is unused', function () {
            const prevSegment1 = { internal: { used: true }, allPrevSegments: [] };
            const prevSegment2 = { internal: { used: true }, allPrevSegments: [] };
            const segment = { internal: { used: false }, allPrevSegments: [prevSegment1, prevSegment2] };
            const result = CodePathSegment.flattenUnusedSegments([segment]);
            assert.deepStrictEqual(result, [prevSegment1, prevSegment2]);
        });

        it('should ignore duplicated segments', function () {
            const segment1 = { internal: { used: true }, allPrevSegments: [] };
            const segment2 = { internal: { used: true }, allPrevSegments: [] };
            const result = CodePathSegment.flattenUnusedSegments([segment1, segment2, segment1, segment2]);
            assert.deepStrictEqual(result, [segment1, segment2]);
        });

        it('should handle segments with mixed usage', function () {
            const prevSegment1 = { internal: { used: true }, allPrevSegments: [] };
            const unusedSegment = { internal: { used: false }, allPrevSegments: [prevSegment1] };
            const usedSegment = { internal: { used: true }, allPrevSegments: [] };
            const result = CodePathSegment.flattenUnusedSegments([unusedSegment, usedSegment]);
            assert.deepStrictEqual(result, [prevSegment1, usedSegment]);
        });

        it('should correctly handle segments with cyclic references', function () {
            const segmentA = { internal: { used: false }, allPrevSegments: [] };
            const segmentB = { internal: { used: false }, allPrevSegments: [segmentA] };
            segmentA.allPrevSegments = [segmentB]; // Introducing cyclic reference

            assert.doesNotThrow(() => {
                CodePathSegment.flattenUnusedSegments([segmentA, segmentB]);
            });
        });

        it('should handle segments with no previous segments correctly', function () {
            const segment = { internal: { used: false }, allPrevSegments: [] };
            const result = CodePathSegment.flattenUnusedSegments([segment]);
            assert.deepStrictEqual(result, []);
        });
    });
});