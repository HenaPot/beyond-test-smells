const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toString', function() {
    it('should return a string in "latitude,longitude" format', function() {
        const point = new geo_point.GeoPoint(37.7749, -122.4194);
        const result = point.toString();
        assert.strictEqual(result, '37.7749,-122.4194');
    });

    it('should handle positive coordinates correctly', function() {
        const point = new geo_point.GeoPoint(40.7128, 74.0060);
        const result = point.toString();
        assert.strictEqual(result, '40.7128,74.006');
    });

    it('should handle negative latitude and positive longitude', function() {
        const point = new geo_point.GeoPoint(-33.8688, 151.2093);
        const result = point.toString();
        assert.strictEqual(result, '-33.8688,151.2093');
    });

    it('should handle negative coordinates correctly', function() {
        const point = new geo_point.GeoPoint(-12.0464, -77.0428);
        const result = point.toString();
        assert.strictEqual(result, '-12.0464,-77.0428');
    });

    it('should handle zero coordinates correctly', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toString();
        assert.strictEqual(result, '0,0');
    });

    it('should handle decimal precision correctly', function() {
        const point = new geo_point.GeoPoint(48.8584, 2.2945);
        const result = point.toString();
        assert.strictEqual(result, '48.8584,2.2945');
    });
});
