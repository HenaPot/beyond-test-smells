const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toObject', function() {
    it('should return an object with latitude and longitude properties', function() {
        const lat = 40.7128;
        const lon = -74.0060;
        const point = new geo_point.GeoPoint(lat, lon);
        const result = point.toObject();
        
        assert.strictEqual(typeof result, 'object');
        assert.strictEqual(result.latitude, lat);
        assert.strictEqual(result.longitude, lon);
    });

    it('should return the correct values for negative coordinates', function() {
        const lat = -33.8688;
        const lon = -151.2093;
        const point = new geo_point.GeoPoint(lat, lon);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, lat);
        assert.strictEqual(result.longitude, lon);
    });

    it('should return the correct values for zero coordinates', function() {
        const lat = 0;
        const lon = 0;
        const point = new geo_point.GeoPoint(lat, lon);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, lat);
        assert.strictEqual(result.longitude, lon);
    });

    it('should return a new object each time called', function() {
        const point = new geo_point.GeoPoint(34.0522, -118.2437);
        const result1 = point.toObject();
        const result2 = point.toObject();
        
        assert.notStrictEqual(result1, result2); // Different object references
        assert.deepStrictEqual(result1, result2); // But same content
    });
});
