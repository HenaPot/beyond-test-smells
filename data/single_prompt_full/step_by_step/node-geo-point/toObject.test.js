const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toObject', function() {
    it('should return an object with latitude and longitude properties', function() {
        const point = new geo_point.GeoPoint(40.7128, -74.0060);
        const result = point.toObject();
        
        assert.strictEqual(typeof result, 'object');
        assert.strictEqual(Object.keys(result).length, 2);
        assert.strictEqual('latitude' in result, true);
        assert.strictEqual('longitude' in result, true);
    });

    it('should return exact coordinate values', function() {
        const lat = 40.7128;
        const lng = -74.0060;
        const point = new geo_point.GeoPoint(lat, lng);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, lat);
        assert.strictEqual(result.longitude, lng);
    });

    it('should handle minimum valid coordinates', function() {
        const point = new geo_point.GeoPoint(-90, -180);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, -90);
        assert.strictEqual(result.longitude, -180);
    });

    it('should handle maximum valid coordinates', function() {
        const point = new geo_point.GeoPoint(90, 180);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, 90);
        assert.strictEqual(result.longitude, 180);
    });

    it('should handle zero coordinates', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, 0);
        assert.strictEqual(result.longitude, 0);
    });

    it('should handle floating point precision', function() {
        const lat = 34.052235;
        const lng = -118.243683;
        const point = new geo_point.GeoPoint(lat, lng);
        const result = point.toObject();
        
        assert.strictEqual(result.latitude, lat);
        assert.strictEqual(result.longitude, lng);
    });
});
