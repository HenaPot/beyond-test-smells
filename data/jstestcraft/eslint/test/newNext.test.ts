const assert = require('assert');
const { CodePathSegment } = require('/UT/dataset/eslint/lib/linter/code-path-analysis/code-path-segment.js');

describe('CodePathSegment', () => {
    describe('newNext', () => {
        it('should create a new CodePathSegment with flattened unused segments', () => {
            const id = 'segment1';
            const allPrevSegments = [
                { reachable: true },
                { reachable: false },
            ];
            const segment = CodePathSegment.newNext(id, allPrevSegments);

            assert.strictEqual(segment.id, id);
            assert(Array.isArray(segment.prevSegments));
            assert.strictEqual(segment.reachable, true);
        });

        it('should correctly set reachable to false if no previous segments are reachable', () => {
            const id = 'segment2';
            const allPrevSegments = [
                { reachable: false },
                { reachable: false },
            ];
            const segment = CodePathSegment.newNext(id, allPrevSegments);

            assert.strictEqual(segment.reachable, false);
        });

        it('should handle empty previous segments', () => {
            const id = 'segment3';
            const allPrevSegments = [];
            const segment = CodePathSegment.newNext(id, allPrevSegments);

            assert.strictEqual(segment.id, id);
            assert.strictEqual(segment.prevSegments.length, 0);
            assert.strictEqual(segment.reachable, false);
        });

        it('should throw an error if id is not provided', () => {
            const allPrevSegments = [{ reachable: true }];
            assert.throws(() => {
                CodePathSegment.newNext(undefined, allPrevSegments);
            }, /Cannot read property 'id' of undefined/);
        });

        it('should handle null and undefined in previous segments', () => {
            const id = 'segment4';
            const allPrevSegments = [null, undefined];
            const segment = CodePathSegment.newNext(id, allPrevSegments);

            assert.strictEqual(segment.prevSegments.length, 0);
            assert.strictEqual(segment.reachable, false);
        });

        it('should handle incorrect data types in previous segments', () => {
            const id = 'segment5';
            const allPrevSegments = [123, 'string', true];
            const segment = CodePathSegment.newNext(id, allPrevSegments);

            assert.strictEqual(segment.prevSegments.length, 1);
            assert.strictEqual(segment.reachable, false);
        });

        it('should handle very large number of segments gracefully', () => {
            const id = 'segment6';
            const allPrevSegments = new Array(10000).fill({ reachable: false });
            const segment = CodePathSegment.newNext(id, allPrevSegments);

            assert.strictEqual(segment.prevSegments.length, 10000);
            assert.strictEqual(segment.reachable, false);
        });

        it('should handle segments with mixed reachability', () => {
            const id = 'segment7';
            const allPrevSegments = [
                { reachable: false },
                { reachable: true },
                { reachable: false },
            ];
            const segment = CodePathSegment.newNext(id, allPrevSegments);

            assert.strictEqual(segment.reachable, true);
        });

        it('should handle edge case with Infinity', () => {
            const id = 'segment8';
            const allPrevSegments = [Infinity, -Infinity];
            const segment = CodePathSegment.newNext(id, allPrevSegments);

            assert.strictEqual(segment.prevSegments.length, 0);
            assert.strictEqual(segment.reachable, false);
        });

        it('should avoid stack overflow with recursive calls', () => {
            const id = 'segment9';
            const allPrevSegments = [{ reachable: true }];
            const recursiveSegment = CodePathSegment.newNext(id, allPrevSegments);
            const segment = CodePathSegment.newNext(id, [recursiveSegment]);

            assert.strictEqual(segment.reachable, true);
        });
    });
});