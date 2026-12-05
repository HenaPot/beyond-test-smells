const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toString', function() {
    it('should return a comma-separated string of latitude and longitude', function() {
        // Test with positive coordinates
        const point1 = new geo_point.GeoPoint(37.7749, -122.4194);
        assert.strictEqual(point1.toString(), '37.7749,-122.4194');

        // Test with negative latitude
        const point2 = new geo_point.GeoPoint(-12.3456, 98.7654);
        assert.strictEqual(point2.toString(), '-12.3456,98.7654');

        // Test with negative longitude
        const point3 = new geo_point.GeoPoint(0.1234, -0.9876);
        assert.strictEqual(point3.toString(), '0.1234,-0.9876');

        // Test with zero coordinates
        const point4 = new geo_point.GeoPoint(0, 0);
        assert.strictEqual(point4.toString(), '0,0');
    });

    it('should handle integer coordinates correctly', function() {
        const point = new geo_point.GeoPoint(42, -73);
        assert.strictEqual(point.toString(), '42,-73');
    });

    it('should maintain precision of decimal places', function() {
        const point = new geo_point.GeoPoint(12.3456789, -98.7654321);
        assert.strictEqual(point.toString(), '12.3456789,-98.7654321');
    });
});
