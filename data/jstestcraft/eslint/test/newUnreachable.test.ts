// File: /UT/dataset/eslint/test/linter/code-path-analysis/code-path-segment.test.js

const assert = require('assert');
const { CodePathSegment } = require('/UT/dataset/eslint/lib/linter/code-path-analysis/code-path-segment');

describe('CodePathSegment', function() {
    describe('newUnreachable', function() {
        it('should create a new CodePathSegment with the correct properties', function() {
            const id = 'segment1';
            const allPrevSegments = [];

            const segment = CodePathSegment.newUnreachable(id, allPrevSegments);

            assert.strictEqual(segment.id, id);
            assert.strictEqual(segment.reachable, false);
            assert.ok(Array.isArray(segment.prevSegments));
            assert.strictEqual(segment.prevSegments.length, 0);
            assert.ok(segment.used);
        });

        it('should flatten unused segments correctly', function() {
            const id = 'segment2';
            const prevSegment = new CodePathSegment('prev1', [], false);
            const allPrevSegments = [prevSegment];

            const segment = CodePathSegment.newUnreachable(id, allPrevSegments);

            assert.strictEqual(segment.prevSegments.length, 1);
            assert.strictEqual(segment.prevSegments[0], prevSegment);
        });

        it('should handle null and undefined previous segments gracefully', function() {
            const id = 'segment3';

            const segmentWithNull = CodePathSegment.newUnreachable(id, null);
            const segmentWithUndefined = CodePathSegment.newUnreachable(id, undefined);

            assert.ok(Array.isArray(segmentWithNull.prevSegments));
            assert.ok(Array.isArray(segmentWithUndefined.prevSegments));
            assert.strictEqual(segmentWithNull.prevSegments.length, 0);
            assert.strictEqual(segmentWithUndefined.prevSegments.length, 0);
        });

        it('should mark the segment as used', function() {
            const id = 'segment4';
            const allPrevSegments = [];

            const segment = CodePathSegment.newUnreachable(id, allPrevSegments);

            assert.ok(segment.used, 'The segment should be marked as used.');
        });

        it('should throw an error if non-array previous segments are provided', function() {
            const id = 'segment5';
            const invalidPrev = 'not an array';

            assert.throws(() => {
                CodePathSegment.newUnreachable(id, invalidPrev);
            }, {
                name: 'TypeError',
                message: 'Expected allPrevSegments to be an array'
            });
        });
    });
});