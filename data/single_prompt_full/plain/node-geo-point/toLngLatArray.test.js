const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toLngLatArray', function() {
    it('should return an array with longitude and latitude in correct order', function() {
        // Test with positive coordinates
        const point1 = new geo_point.GeoPoint(12.34, 56.78);
        assert.deepStrictEqual(point1.toLngLatArray(), [12.34, 56.78]);

        // Test with negative coordinates
        const point2 = new geo_point.GeoPoint(-12.34, -56.78);
        assert.deepStrictEqual(point2.toLngLatArray(), [-12.34, -56.78]);

        // Test with zero coordinates
        const point3 = new geo_point.GeoPoint(0, 0);
        assert.deepStrictEqual(point3.toLngLatArray(), [0, 0]);
    });

    it('should maintain the precision of coordinates', function() {
        // Test with decimal precision
        const point = new geo_point.GeoPoint(123.456789, -98.765432);
        assert.deepStrictEqual(point.toLngLatArray(), [123.456789, -98.765432]);
    });

    it('should return longitude first and latitude second in the array', function() {
        // Verify the order of elements in the array
        const point = new geo_point.GeoPoint(100, 50);
        const result = point.toLngLatArray();
        assert.strictEqual(result[0], point.longitude);
        assert.strictEqual(result[1], point.latitude);
    });

    it('should return a new array on each call', function() {
        const point = new geo_point.GeoPoint(30, 40);
        const firstCall = point.toLngLatArray();
        const secondCall = point.toLngLatArray();
        
        // Verify contents are equal
        assert.deepStrictEqual(firstCall, secondCall);
        // But they should be different array instances
        assert.notStrictEqual(firstCall, secondCall);
    });
});
