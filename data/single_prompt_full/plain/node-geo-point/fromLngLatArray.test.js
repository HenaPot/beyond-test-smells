const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromLngLatArray', function() {
    it('should create a GeoPoint from a [longitude, latitude] array', function() {
        const array = [-73.935242, 40.730610]; // [lng, lat]
        const point = geo_point.GeoPoint.fromLngLatArray(array);
        
        assert.strictEqual(point.lat, 40.730610);
        assert.strictEqual(point.lng, -73.935242);
    });

    it('should handle integer coordinates', function() {
        const array = [100, 50]; // [lng, lat]
        const point = geo_point.GeoPoint.fromLngLatArray(array);
        
        assert.strictEqual(point.lat, 50);
        assert.strictEqual(point.lng, 100);
    });

    it('should handle decimal coordinates', function() {
        const array = [-122.4194, 37.7749]; // [lng, lat]
        const point = geo_point.GeoPoint.fromLngLatArray(array);
        
        assert.strictEqual(point.lat, 37.7749);
        assert.strictEqual(point.lng, -122.4194);
    });

    it('should throw error when array is undefined', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLngLatArray(undefined);
        }, TypeError);
    });

    it('should throw error when array has insufficient elements', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLngLatArray([100]);
        }, Error);
    });
});
