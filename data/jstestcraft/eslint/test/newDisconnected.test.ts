const assert = require('assert');
const { CodePathSegment } = require('/UT/dataset/eslint/lib/linter/code-path-analysis/code-path-segment.js');

describe('CodePathSegment', function () {
    describe('newDisconnected', function () {

        it('should create a new disconnected CodePathSegment with given id and unreachable previous segments', function () {
            const id = 'segment1';
            const allPrevSegments = [{ reachable: false }, { reachable: false }];
            
            function isReachable(segment) {
                return segment.reachable;
            }

            const segment = CodePathSegment.newDisconnected(id, allPrevSegments);

            assert.strictEqual(segment.id, id);
            assert.deepStrictEqual(segment.prevSegments, []);
            assert.strictEqual(segment.reachable, false);
        });

        it('should create a new disconnected CodePathSegment with given id and reachable previous segments', function () {
            const id = 'segment2';
            const allPrevSegments = [{ reachable: false }, { reachable: true }];
            
            function isReachable(segment) {
                return segment.reachable;
            }

            const segment = CodePathSegment.newDisconnected(id, allPrevSegments);

            assert.strictEqual(segment.id, id);
            assert.deepStrictEqual(segment.prevSegments, []);
            assert.strictEqual(segment.reachable, true);
        });

        it('should handle empty previous segments array', function () {
            const id = 'segment3';
            const allPrevSegments = [];

            function isReachable(segment) {
                return segment.reachable;
            }

            const segment = CodePathSegment.newDisconnected(id, allPrevSegments);

            assert.strictEqual(segment.id, id);
            assert.deepStrictEqual(segment.prevSegments, []);
            assert.strictEqual(segment.reachable, false);
        });

        it('should handle previous segments with undefined reachability', function () {
            const id = 'segment4';
            const allPrevSegments = [{}, {}];

            function isReachable(segment) {
                return segment.reachable;
            }

            const segment = CodePathSegment.newDisconnected(id, allPrevSegments);

            assert.strictEqual(segment.id, id);
            assert.deepStrictEqual(segment.prevSegments, []);
            assert.strictEqual(segment.reachable, false);
        });

        it('should handle null input for allPrevSegments', function () {
            const id = 'segment5';
            const allPrevSegments = null;

            function isReachable(segment) {
                return segment.reachable;
            }

            assert.throws(() => {
                CodePathSegment.newDisconnected(id, allPrevSegments);
            }, TypeError);
        });

        it('should handle undefined input for allPrevSegments', function () {
            const id = 'segment6';
            const allPrevSegments = undefined;

            function isReachable(segment) {
                return segment.reachable;
            }

            assert.throws(() => {
                CodePathSegment.newDisconnected(id, allPrevSegments);
            }, TypeError);
        });

        it('should handle non-array input for allPrevSegments', function () {
            const id = 'segment7';
            const allPrevSegments = 'not an array';

            function isReachable(segment) {
                return segment.reachable;
            }

            assert.throws(() => {
                CodePathSegment.newDisconnected(id, allPrevSegments);
            }, TypeError);
        });
    });
});