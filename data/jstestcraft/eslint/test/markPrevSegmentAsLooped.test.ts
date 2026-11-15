// Import necessary modules
const assert = require('assert');
const path = require('path');

// Absolute path to the module under test
const CodePathSegment = require('/UT/dataset/eslint/lib/linter/code-path-analysis/code-path-segment.js');

// Test suite for CodePathSegment class
describe('CodePathSegment', function () {
    describe('Static Method: markPrevSegmentAsLooped', function () {

        it('should add prevSegment to loopedPrevSegments array', function () {
            // Setup: Create a segment object with an internal property
            const segment = { internal: { loopedPrevSegments: [] } };
            const prevSegment = { id: 'prev1' };

            // Execute: Call the method under test
            CodePathSegment.markPrevSegmentAsLooped(segment, prevSegment);

            // Assert: Check if prevSegment is added to loopedPrevSegments
            assert.strictEqual(segment.internal.loopedPrevSegments.length, 1);
            assert.strictEqual(segment.internal.loopedPrevSegments[0], prevSegment);
        });

        it('should handle adding multiple prevSegments correctly', function () {
            const segment = { internal: { loopedPrevSegments: [] } };
            const prevSegment1 = { id: 'prev1' };
            const prevSegment2 = { id: 'prev2' };

            CodePathSegment.markPrevSegmentAsLooped(segment, prevSegment1);
            CodePathSegment.markPrevSegmentAsLooped(segment, prevSegment2);

            assert.strictEqual(segment.internal.loopedPrevSegments.length, 2);
            assert.strictEqual(segment.internal.loopedPrevSegments[0], prevSegment1);
            assert.strictEqual(segment.internal.loopedPrevSegments[1], prevSegment2);
        });

        it('should handle empty segment.internal.loopedPrevSegments', function () {
            const segment = { internal: { loopedPrevSegments: [] } };
            const prevSegment = { id: 'prev1' };

            CodePathSegment.markPrevSegmentAsLooped(segment, prevSegment);

            assert.strictEqual(segment.internal.loopedPrevSegments.length, 1);
            assert.strictEqual(segment.internal.loopedPrevSegments[0], prevSegment);
        });

        it('should throw an error if segment is null or undefined', function () {
            const prevSegment = { id: 'prev1' };

            assert.throws(() => {
                CodePathSegment.markPrevSegmentAsLooped(null, prevSegment);
            }, /Cannot read property 'internal' of null/);

            assert.throws(() => {
                CodePathSegment.markPrevSegmentAsLooped(undefined, prevSegment);
            }, /Cannot read property 'internal' of undefined/);
        });

        it('should throw an error if prevSegment is null or undefined', function () {
            const segment = { internal: { loopedPrevSegments: [] } };

            assert.throws(() => {
                CodePathSegment.markPrevSegmentAsLooped(segment, null);
            }, /Cannot push null/);

            assert.throws(() => {
                CodePathSegment.markPrevSegmentAsLooped(segment, undefined);
            }, /Cannot push undefined/);
        });

        it('should gracefully handle segment without internal.loopedPrevSegments array', function () {
            const segment = { internal: {} };
            const prevSegment = { id: 'prev1' };

            assert.throws(() => {
                CodePathSegment.markPrevSegmentAsLooped(segment, prevSegment);
            }, /Cannot read property 'push' of undefined/);
        });
    });
});