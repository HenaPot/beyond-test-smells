const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromLatLngArray', function() {
    it('should create a GeoPoint from a valid lat-lng array', function() {
        const array = [40.7128, -74.0060]; // New York coordinates
        const point = geo_point.GeoPoint.fromLatLngArray(array);
        
        assert.strictEqual(point.lat(), array[0]);
        assert.strictEqual(point.lng(), array[1]);
    });

    it('should handle negative latitude values', function() {
        const array = [-33.8688, 151.2093]; // Sydney coordinates
        const point = geo_point.GeoPoint.fromLatLngArray(array);
        
        assert.strictEqual(point.lat(), array[0]);
        assert.strictEqual(point.lng(), array[1]);
    });

    it('should handle negative longitude values', function() {
        const array = [51.5074, -0.1278]; // London coordinates
        const point = geo_point.GeoPoint.fromLatLngArray(array);
        
        assert.strictEqual(point.lat(), array[0]);
        assert.strictEqual(point.lng(), array[1]);
    });

    it('should throw an error when array is undefined', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLatLngArray(undefined);
        }, TypeError);
    });

    it('should throw an error when array has insufficient elements', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLatLngArray([40.7128]);
        }, Error);
    });

    it('should throw an error when array elements are not numbers', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLatLngArray(['40.7128', '-74.0060']);
        }, TypeError);
    });
});
