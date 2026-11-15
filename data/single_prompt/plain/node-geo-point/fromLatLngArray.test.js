const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromLatLngArray', function() {
    it('should create a GeoPoint from a valid lat-lng array', function() {
        const testArray = [40.7128, -74.0060]; // New York coordinates
        const point = geo_point.GeoPoint.fromLatLngArray(testArray);
        
        assert.strictEqual(point.lat(), testArray[0]);
        assert.strictEqual(point.lng(), testArray[1]);
    });

    it('should create a GeoPoint from an array with zero values', function() {
        const testArray = [0, 0]; // Null Island coordinates
        const point = geo_point.GeoPoint.fromLatLngArray(testArray);
        
        assert.strictEqual(point.lat(), testArray[0]);
        assert.strictEqual(point.lng(), testArray[1]);
    });

    it('should throw an error when array is undefined', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLatLngArray(undefined);
        }, Error);
    });

    it('should throw an error when array has only one element', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLatLngArray([40.7128]);
        }, Error);
    });

    it('should throw an error when array has more than two elements', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromLatLngArray([40.7128, -74.0060, 100]);
        }, Error);
    });

    it('should handle negative latitude values', function() {
        const testArray = [-33.8688, 151.2093]; // Sydney coordinates
        const point = geo_point.GeoPoint.fromLatLngArray(testArray);
        
        assert.strictEqual(point.lat(), testArray[0]);
        assert.strictEqual(point.lng(), testArray[1]);
    });

    it('should handle negative longitude values', function() {
        const testArray = [51.5074, -0.1278]; // London coordinates
        const point = geo_point.GeoPoint.fromLatLngArray(testArray);
        
        assert.strictEqual(point.lat(), testArray[0]);
        assert.strictEqual(point.lng(), testArray[1]);
    });
});
