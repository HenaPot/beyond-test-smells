const assert = require('assert');
const GeoPoint = require('geo-point').GeoPoint;

describe('GeoPoint.prototype.toString', function() {
    it('should return correct string for positive coordinates', function() {
        const point = new GeoPoint(40.7128, 74.0060);
        assert.strictEqual(point.toString(), '40.7128,74.006');
    });

    it('should return correct string for negative coordinates', function() {
        const point = new GeoPoint(-33.8688, 151.2093);
        assert.strictEqual(point.toString(), '-33.8688,151.2093');
    });

    it('should return correct string for zero coordinates', function() {
        const point = new GeoPoint(0, 0);
        assert.strictEqual(point.toString(), '0,0');
    });

    it('should return correct string for whole number coordinates', function() {
        const point = new GeoPoint(45, -90);
        assert.strictEqual(point.toString(), '45,-90');
    });

    it('should return correct string for very precise coordinates', function() {
        const point = new GeoPoint(12.3456789, -98.7654321);
        assert.strictEqual(point.toString(), '12.3456789,-98.7654321');
    });

    it('should handle very large coordinate values', function() {
        const point = new GeoPoint(179.999999, 89.999999);
        assert.strictEqual(point.toString(), '179.999999,89.999999');
    });

    // Note: The following test shows current behavior, but may not be desired
    it('should handle undefined coordinates by coercion', function() {
        const point = new GeoPoint();
        assert.strictEqual(point.toString(), 'undefined,undefined');
    });
});
