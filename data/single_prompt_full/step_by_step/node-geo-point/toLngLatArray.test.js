const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toLngLatArray', function() {
    it('should return correct array for positive coordinates', function() {
        const point = new geo_point.GeoPoint(34.0522, -118.2437);
        const result = point.toLngLatArray();
        assert(Array.isArray(result), 'Should return an array');
        assert.strictEqual(result.length, 2, 'Array should have 2 elements');
        assert.strictEqual(result[0], -118.2437, 'First element should be longitude');
        assert.strictEqual(result[1], 34.0522, 'Second element should be latitude');
    });

    it('should return correct array for negative coordinates', function() {
        const point = new geo_point.GeoPoint(-33.8688, 151.2093);
        const result = point.toLngLatArray();
        assert.deepStrictEqual(result, [151.2093, -33.8688]);
    });

    it('should return correct array for zero coordinates', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toLngLatArray();
        assert.deepStrictEqual(result, [0, 0]);
    });

    it('should return correct array for floating point coordinates', function() {
        const point = new geo_point.GeoPoint(40.7128, -74.0060);
        const result = point.toLngLatArray();
        assert.strictEqual(result[0], -74.0060);
        assert.strictEqual(result[1], 40.7128);
    });

    it('should maintain exact coordinate values', function() {
        const longitude = 179.99999999;
        const latitude = -89.99999999;
        const point = new geo_point.GeoPoint(latitude, longitude);
        const result = point.toLngLatArray();
        assert.strictEqual(result[0], longitude);
        assert.strictEqual(result[1], latitude);
    });

    it('should return longitude first, latitude second', function() {
        const point = new geo_point.GeoPoint(10, 20);
        const result = point.toLngLatArray();
        assert.strictEqual(result[0], 20);
        assert.strictEqual(result[1], 10);
    });
});
