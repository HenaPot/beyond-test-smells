const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toLatLngArray', function() {
    it('should return an array with latitude first then longitude', function() {
        const point = new geo_point.GeoPoint(40.7128, -74.0060); // New York
        const result = point.toLatLngArray();
        assert.strictEqual(Array.isArray(result), true);
        assert.strictEqual(result.length, 2);
        assert.strictEqual(result[0], 40.7128);
        assert.strictEqual(result[1], -74.0060);
    });

    it('should handle positive coordinates', function() {
        const point = new geo_point.GeoPoint(35.6895, 139.6917); // Tokyo
        const result = point.toLatLngArray();
        assert.deepStrictEqual(result, [35.6895, 139.6917]);
    });

    it('should handle negative coordinates', function() {
        const point = new geo_point.GeoPoint(-33.8688, -70.2963); // Santiago
        const result = point.toLatLngArray();
        assert.deepStrictEqual(result, [-33.8688, -70.2963]);
    });

    it('should handle latitude boundary values', function() {
        const northPole = new geo_point.GeoPoint(90, 0);
        const southPole = new geo_point.GeoPoint(-90, 0);
        assert.deepStrictEqual(northPole.toLatLngArray(), [90, 0]);
        assert.deepStrictEqual(southPole.toLatLngArray(), [-90, 0]);
    });

    it('should handle longitude boundary values', function() {
        const maxEast = new geo_point.GeoPoint(0, 180);
        const maxWest = new geo_point.GeoPoint(0, -180);
        assert.deepStrictEqual(maxEast.toLatLngArray(), [0, 180]);
        assert.deepStrictEqual(maxWest.toLatLngArray(), [0, -180]);
    });

    it('should return decimal values as stored', function() {
        const point = new geo_point.GeoPoint(51.5074, -0.1278); // London
        const result = point.toLatLngArray();
        assert.strictEqual(result[0], 51.5074);
        assert.strictEqual(result[1], -0.1278);
    });
});
