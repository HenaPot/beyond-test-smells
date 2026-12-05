const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.adjustPrecision', function() {
    const testPoint = new GeoPoint(40.7128, -74.0060); // New York coordinates

    it('should create a new GeoPoint with adjusted precision', function() {
        const adjusted = testPoint.adjustPrecision(2);
        assert(adjusted instanceof GeoPoint);
        assert.notStrictEqual(adjusted, testPoint);
    });

    it('should correctly round coordinates to specified precision', function() {
        const adjusted = testPoint.adjustPrecision(2);
        assert.strictEqual(adjusted.latitude, 40.71);
        assert.strictEqual(adjusted.longitude, -74.01);
    });

    it('should handle zero precision (round to whole numbers)', function() {
        const adjusted = testPoint.adjustPrecision(0);
        assert.strictEqual(adjusted.latitude, 41);
        assert.strictEqual(adjusted.longitude, -74);
    });

    it('should handle high precision values', function() {
        const point = new GeoPoint(40.71281234, -74.00604321);
        const adjusted = point.adjustPrecision(6);
        assert.strictEqual(adjusted.latitude, 40.712812);
        assert.strictEqual(adjusted.longitude, -74.006043);
    });

    it('should not modify the original GeoPoint', function() {
        const originalLat = testPoint.latitude;
        const originalLon = testPoint.longitude;
        testPoint.adjustPrecision(2);
        assert.strictEqual(testPoint.latitude, originalLat);
        assert.strictEqual(testPoint.longitude, originalLon);
    });

    it('should throw for negative precision', function() {
        assert.throws(() => testPoint.adjustPrecision(-1), Error);
    });

    it('should throw for non-number precision', function() {
        assert.throws(() => testPoint.adjustPrecision('2'), Error);
        assert.throws(() => testPoint.adjustPrecision(null), Error);
        assert.throws(() => testPoint.adjustPrecision(undefined), Error);
    });

    it('should handle floating-point precision input by converting to integer', function() {
        const adjusted = testPoint.adjustPrecision(2.999);
        assert.strictEqual(adjusted.latitude, 40.71);
        assert.strictEqual(adjusted.longitude, -74.01);
    });
});
