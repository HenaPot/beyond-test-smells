const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toLatLngArray', function() {
    it('should return an array with latitude and longitude in correct order', function() {
        const point = new geo_point.GeoPoint(40.7128, -74.0060);
        const result = point.toLatLngArray();
        assert.deepStrictEqual(result, [40.7128, -74.0060]);
    });

    it('should return correct array for maximum valid coordinates', function() {
        const point = new geo_point.GeoPoint(90, 180);
        const result = point.toLatLngArray();
        assert.deepStrictEqual(result, [90, 180]);
    });

    it('should return correct array for minimum valid coordinates', function() {
        const point = new geo_point.GeoPoint(-90, -180);
        const result = point.toLatLngArray();
        assert.deepStrictEqual(result, [-90, -180]);
    });

    it('should return correct array for zero coordinates', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toLatLngArray();
        assert.deepStrictEqual(result, [0, 0]);
    });

    it('should always return an array', function() {
        const point = new geo_point.GeoPoint(34.0522, -118.2437);
        const result = point.toLatLngArray();
        assert(Array.isArray(result), 'Result should be an array');
    });

    it('should always return array with length 2', function() {
        const point = new geo_point.GeoPoint(-33.8688, 151.2093);
        const result = point.toLatLngArray();
        assert.strictEqual(result.length, 2);
    });

    it('array elements should match the point coordinates', function() {
        const lat = 51.5074;
        const lng = -0.1278;
        const point = new geo_point.GeoPoint(lat, lng);
        const result = point.toLatLngArray();
        assert.strictEqual(result[0], lat, 'First element should be latitude');
        assert.strictEqual(result[1], lng, 'Second element should be longitude');
    });
});
