// Import necessary modules
const assert = require('assert');
const { describe, it, beforeEach } = require('mocha');

// Import the module to be tested
const { CodePathSegment } = require('/UT/dataset/eslint/lib/linter/code-path-analysis/code-path-segment.js');

// Unit tests for CodePathSegment.markUsed
describe('CodePathSegment.markUsed', () => {
    let segment;

    // Setup a new segment object before each test
    beforeEach(() => {
        segment = {
            internal: { used: false },
            reachable: false,
            allPrevSegments: [],
            allNextSegments: [],
            nextSegments: []
        };
    });

    it('should not mark a segment as used if it is already marked', () => {
        segment.internal.used = true;
        CodePathSegment.markUsed(segment);
        assert.strictEqual(segment.internal.used, true);
    });

    it('should mark the segment as used', () => {
        CodePathSegment.markUsed(segment);
        assert.strictEqual(segment.internal.used, true);
    });

    it('should add segment to allPrevSegments next segments when reachable', () => {
        segment.reachable = true;
        const prevSegment = { allNextSegments: [], nextSegments: [] };
        segment.allPrevSegments.push(prevSegment);

        CodePathSegment.markUsed(segment);
        
        assert.strictEqual(prevSegment.allNextSegments.includes(segment), true);
        assert.strictEqual(prevSegment.nextSegments.includes(segment), true);
    });

    it('should add segment only to allPrevSegments allNextSegments when not reachable', () => {
        const prevSegment = { allNextSegments: [], nextSegments: [] };
        segment.allPrevSegments.push(prevSegment);

        CodePathSegment.markUsed(segment);

        assert.strictEqual(prevSegment.allNextSegments.includes(segment), true);
        assert.strictEqual(prevSegment.nextSegments.includes(segment), false);
    });

    it('should handle empty allPrevSegments without errors', () => {
        CodePathSegment.markUsed(segment);
        assert.strictEqual(segment.internal.used, true);
    });

    // Test edge cases
    it('should handle segment with no allPrevSegments', () => {
        segment.allPrevSegments = null;

        assert.doesNotThrow(() => {
            CodePathSegment.markUsed(segment);
        });
    });

    it('should handle segment with undefined properties', () => {
        segment.internal = undefined;

        assert.doesNotThrow(() => {
            segment.internal = { used: false };
            CodePathSegment.markUsed(segment);
        });

        assert.strictEqual(segment.internal.used, true);
    });

    it('should handle null segment', () => {
        assert.throws(() => {
            CodePathSegment.markUsed(null);
        }, TypeError);
    });

    it('should handle segment with non-array allPrevSegments', () => {
        segment.allPrevSegments = 'not-an-array';

        assert.throws(() => {
            CodePathSegment.markUsed(segment);
        }, TypeError);
    });

    it('should correctly handle segment with allPrevSegments as empty objects', () => {
        segment.allPrevSegments = [{}];

        assert.doesNotThrow(() => {
            CodePathSegment.markUsed(segment);
        });
    });
});