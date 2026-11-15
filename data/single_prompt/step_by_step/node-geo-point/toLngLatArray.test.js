const assert = require('assert');
const GeoPoint = require('geo-point').GeoPoint;

describe('GeoPoint.prototype.toLngLatArray', function() {
    it('should return longitude first and latitude second in array', function() {
        const point = new GeoPoint(12.34, 56.78);
        const result = point.toLngLatArray();
        
        assert.strictEqual(Array.isArray(result), true);
        assert.strictEqual(result.length, 2);
        assert.strictEqual(result[0], 12.34);
        assert.strictEqual(result[1], 56.78);
    });

    it('should work with negative coordinates', function() {
        const point = new GeoPoint(-118.2437, 34.0522);
        const result = point.toLngLatArray();
        
        assert.strictEqual(result[0], -118.2437);
        assert.strictEqual(result[1], 34.0522);
    });

    it('should work with zero coordinates', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toLngLatArray();
        
        assert.strictEqual(result[0], 0);
        assert.strictEqual(result[1], 0);
    });

    it('should return a new array each time', function() {
        const point = new GeoPoint(1, 2);
        const result1 = point.toLngLatArray();
        const result2 = point.toLngLatArray();
        
        assert.notStrictEqual(result1, result2); // Different array instances
        assert.deepStrictEqual(result1, result2); // Same content
    });

    it('should not modify the original point', function() {
        const point = new GeoPoint(10, 20);
        const originalLng = point.longitude;
        const originalLat = point.latitude;
        
        point.toLngLatArray();
        
        assert.strictEqual(point.longitude, originalLng);
        assert.strictEqual(point.latitude, originalLat);
    });
});
