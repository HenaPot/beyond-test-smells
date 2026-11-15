const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.fromLatLngArray', function() {
    it('should create GeoPoint from valid lat/lng array', function() {
        const point = GeoPoint.fromLatLngArray([40.7128, -74.0060]);
        assert.ok(point instanceof GeoPoint);
        assert.strictEqual(point.lat, 40.7128);
        assert.strictEqual(point.lng, -74.0060);
    });

    it('should create GeoPoint from string numbers that can convert', function() {
        const point = GeoPoint.fromLatLngArray(['40.7128', '-74.0060']);
        assert.ok(point instanceof GeoPoint);
        assert.strictEqual(point.lat, 40.7128);
        assert.strictEqual(point.lng, -74.0060);
    });

    it('should throw error for empty array', function() {
        assert.throws(() => {
            GeoPoint.fromLatLngArray([]);
        }, /Invalid array length/);
    });

    it('should throw error for array with only 1 element', function() {
        assert.throws(() => {
            GeoPoint.fromLatLngArray([40.7128]);
        }, /Invalid array length/);
    });

    it('should throw error for non-numeric values', function() {
        assert.throws(() => {
            GeoPoint.fromLatLngArray(['abc', 'xyz']);
        }, /Invalid latitude or longitude/);
    });

    it('should throw error for out-of-range coordinates', function() {
        assert.throws(() => {
            GeoPoint.fromLatLngArray([100, -200]);
        }, /Invalid latitude or longitude/);
    });

    it('should throw error for non-array input', function() {
        assert.throws(() => {
            GeoPoint.fromLatLngArray({lat: 40, lng: -74});
        }, /Input must be an array/);
        
        assert.throws(() => {
            GeoPoint.fromLatLngArray('40.7128,-74.0060');
        }, /Input must be an array/);
        
        assert.throws(() => {
            GeoPoint.fromLatLngArray(40.7128);
        }, /Input must be an array/);
    });

    it('should handle edge coordinate values correctly', function() {
        const point1 = GeoPoint.fromLatLngArray([90, 180]);
        assert.strictEqual(point1.lat, 90);
        assert.strictEqual(point1.lng, 180);
        
        const point2 = GeoPoint.fromLatLngArray([-90, -180]);
        assert.strictEqual(point2.lat, -90);
        assert.strictEqual(point2.lng, -180);
    });
});
