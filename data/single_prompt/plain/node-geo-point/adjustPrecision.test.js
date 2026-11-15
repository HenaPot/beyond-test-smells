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

    it('should handle zero precision (integer values)', function() {
        const point = new GeoPoint(40.7128, -74.0060);
        const adjusted = point.adjustPrecision(0);
        
        assert.strictEqual(adjusted.latitude, 41);
        assert.strictEqual(adjusted.longitude, -74);
    });

    it('should handle high precision values', function() {
        const point = new GeoPoint(40.71287654321, -74.00609876543);
        const adjusted = point.adjustPrecision(5);
        
        assert.strictEqual(adjusted.latitude, 40.71288);
        assert.strictEqual(adjusted.longitude, -74.00610);
    });

    it('should return a new GeoPoint instance', function() {
        const point = new GeoPoint(40.7128, -74.0060);
        const adjusted = point.adjustPrecision(2);
        
        assert(adjusted instanceof GeoPoint);
        assert.notStrictEqual(adjusted, point);
    });

    it('should handle negative coordinates correctly', function() {
        const point = new GeoPoint(-40.7128, -74.0060);
        const adjusted = point.adjustPrecision(1);
        
        assert.strictEqual(adjusted.latitude, -40.7);
        assert.strictEqual(adjusted.longitude, -74.0);
    });

    it('should handle edge case of maximum precision (20)', function() {
        const point = new GeoPoint(40.71287654321234567890, -74.00609876543234567890);
        const adjusted = point.adjustPrecision(20);
        
        assert.strictEqual(adjusted.latitude, 40.71287654321234567890);
        assert.strictEqual(adjusted.longitude, -74.00609876543234567890);
    });
});
