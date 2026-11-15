const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.prototype.adjustPrecision', function() {
    const originalPoint = new GeoPoint(40.123456, -74.654321);

    it('should reduce precision to specified decimal places', function() {
        const adjusted = originalPoint.adjustPrecision(2);
        assert.strictEqual(adjusted.latitude, 40.12);
        assert.strictEqual(adjusted.longitude, -74.65);
    });

    it('should handle zero precision (round to whole numbers)', function() {
        const adjusted = originalPoint.adjustPrecision(0);
        assert.strictEqual(adjusted.latitude, 40);
        assert.strictEqual(adjusted.longitude, -75);
    });

    it('should maintain high precision when requested', function() {
        const adjusted = originalPoint.adjustPrecision(6);
        assert.strictEqual(adjusted.latitude, 40.123456);
        assert.strictEqual(adjusted.longitude, -74.654321);
    });

    it('should round values correctly', function() {
        const point = new GeoPoint(40.123456, -74.654321);
        const adjusted = point.adjustPrecision(3);
        assert.strictEqual(adjusted.latitude, 40.123);
        assert.strictEqual(adjusted.longitude, -74.654);
    });

    it('should return a new GeoPoint instance', function() {
        const adjusted = originalPoint.adjustPrecision(2);
        assert.notStrictEqual(adjusted, originalPoint);
        assert(adjusted instanceof GeoPoint);
    });

    it('should handle edge coordinate values', function() {
        const edgePoint = new GeoPoint(0.000001, -179.999999);
        const adjusted = edgePoint.adjustPrecision(2);
        assert.strictEqual(adjusted.latitude, 0.00);
        assert.strictEqual(adjusted.longitude, -180.00);
    });

    it('should throw when precision is negative', function() {
        assert.throws(() => {
            originalPoint.adjustPrecision(-1);
        }, /TypeError|RangeError/);
    });

    it('should throw when precision is not a number', function() {
        assert.throws(() => {
            originalPoint.adjustPrecision('two');
        }, TypeError);
    });

    it('should handle non-integer precision by flooring', function() {
        const adjusted = originalPoint.adjustPrecision(2.9);
        assert.strictEqual(adjusted.latitude.toFixed(2), '40.12');
        assert.strictEqual(adjusted.longitude.toFixed(2), '-74.65');
    });

    it('should preserve original point values', function() {
        originalPoint.adjustPrecision(2);
        assert.strictEqual(originalPoint.latitude, 40.123456);
        assert.strictEqual(originalPoint.longitude, -74.654321);
    });
});
