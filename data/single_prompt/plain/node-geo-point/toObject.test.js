const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toObject', function() {
    it('should return an object with latitude and longitude properties', function() {
        const point = new geo_point.GeoPoint(40.7128, -74.0060);
        const result = point.toObject();
        
        assert.strictEqual(typeof result, 'object');
        assert.strictEqual('latitude' in result, true);
        assert.strictEqual('longitude' in result, true);
    });

    it('should return an object with correct latitude and longitude values', function() {
        const lat = 34.0522;
        const lng = -118.2437;
        const point = new geo_point.GeoPoint(lat, lng);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, lat);
        assert.strictEqual(result.longitude, lng);
    });

    it('should return a new object each time', function() {
        const point = new geo_point.GeoPoint(51.5074, -0.1278);
        const firstCall = point.toObject();
        const secondCall = point.toObject();
        
        assert.notStrictEqual(firstCall, secondCall);
        assert.deepStrictEqual(firstCall, secondCall);
    });

    it('should handle negative coordinates correctly', function() {
        const point = new geo_point.GeoPoint(-33.8688, 151.2093);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, -33.8688);
        assert.strictEqual(result.longitude, 151.2093);
    });

    it('should handle zero coordinates correctly', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, 0);
        assert.strictEqual(result.longitude, 0);
    });
});
