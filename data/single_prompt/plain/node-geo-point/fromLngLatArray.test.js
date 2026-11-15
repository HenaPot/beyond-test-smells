const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromLngLatArray', function() {
    it('should create a GeoPoint with correct latitude and longitude from array', function() {
        const array = [-73.935242, 40.730610]; // [longitude, latitude]
        const point = geo_point.GeoPoint.fromLngLatArray(array);
        
        assert.strictEqual(point.lat, 40.730610);
        assert.strictEqual(point.lng, -73.935242);
    });

    it('should handle integer values correctly', function() {
        const array = [100, 50];
        const point = geo_point.GeoPoint.fromLngLatArray(array);
        
        assert.strictEqual(point.lat, 50);
        assert.strictEqual(point.lng, 100);
    });

    it('should handle negative values correctly', function() {
        const array = [-180, -90];
        const point = geo_point.GeoPoint.fromLngLatArray(array);
        
        assert.strictEqual(point.lat, -90);
        assert.strictEqual(point.lng, -180);
    });

    it('should throw an error when array is undefined', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLngLatArray(undefined);
        }, TypeError);
    });

    it('should throw an error when array is not an array', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLngLatArray('not an array');
        }, TypeError);
    });

    it('should throw an error when array has less than 2 elements', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLngLatArray([100]);
        }, Error);
    });

    it('should throw an error when array elements are not numbers', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLngLatArray(['a', 'b']);
        }, TypeError);
    });
});
