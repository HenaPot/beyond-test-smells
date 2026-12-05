const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.adjustPrecision', function() {
    it('should adjust latitude and longitude to specified precision', function() {
        const point = new GeoPoint(40.7128, -74.0060);
        const adjusted = point.adjustPrecision(2);
        
        assert.strictEqual(adjusted.latitude, 40.71);
        assert.strictEqual(adjusted.longitude, -74.01);
    });

    it('should handle zero precision by rounding to integers', function() {
        const point = new GeoPoint(40.7128, -74.0060);
        const adjusted = point.adjustPrecision(0);
        
        assert.strictEqual(adjusted.latitude, 41);
        assert.strictEqual(adjusted.longitude, -74);
    });

    it('should handle high precision values', function() {
        const point = new GeoPoint(40.71287654, -74.00609876);
        const adjusted = point.adjustPrecision(6);
        
        assert.strictEqual(adjusted.latitude, 40.712877);
        assert.strictEqual(adjusted.longitude, -74.006099);
    });

    it('should return a new GeoPoint instance', function() {
        const point = new GeoPoint(40.7128, -74.0060);
        const adjusted = point.adjustPrecision(2);
        
        assert(adjusted instanceof GeoPoint);
        assert.notStrictEqual(adjusted, point);
    });

    it('should handle negative coordinates correctly', function() {
        const point = new GeoPoint(-40.7128, -74.0060);
        const adjusted = point.adjustPrecision(3);
        
        assert.strictEqual(adjusted.latitude, -40.713);
        assert.strictEqual(adjusted.longitude, -74.006);
    });

    it('should handle edge case of maximum decimal places', function() {
        const point = new GeoPoint(0.000000001, -0.000000001);
        const adjusted = point.adjustPrecision(8);
        
        assert.strictEqual(adjusted.latitude, 0);
        assert.strictEqual(adjusted.longitude, -0);
    });
});
