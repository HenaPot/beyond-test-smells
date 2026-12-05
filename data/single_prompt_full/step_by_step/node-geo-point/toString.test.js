const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.prototype.toString', function() {
    it('should return correct string for positive coordinates', function() {
        const point = new geo_point.GeoPoint(34.0522, 118.2437);
        assert.strictEqual(point.toString(), '34.0522,118.2437');
    });

    it('should return correct string for negative coordinates', function() {
        const point = new geo_point.GeoPoint(-33.8688, -70.2963);
        assert.strictEqual(point.toString(), '-33.8688,-70.2963');
    });

    it('should handle latitude boundary values', function() {
        const northPole = new geo_point.GeoPoint(90, 0);
        const southPole = new geo_point.GeoPoint(-90, 0);
        assert.strictEqual(northPole.toString(), '90,0');
        assert.strictEqual(southPole.toString(), '-90,0');
    });

    it('should handle longitude boundary values', function() {
        const maxEast = new geo_point.GeoPoint(0, 180);
        const maxWest = new geo_point.GeoPoint(0, -180);
        assert.strictEqual(maxEast.toString(), '0,180');
        assert.strictEqual(maxWest.toString(), '0,-180');
    });

    it('should handle zero coordinates', function() {
        const zeroPoint = new geo_point.GeoPoint(0, 0);
        assert.strictEqual(zeroPoint.toString(), '0,0');
    });

    it('should maintain decimal precision', function() {
        const precisePoint = new geo_point.GeoPoint(12.3456789, 98.7654321);
        assert.strictEqual(precisePoint.toString(), '12.3456789,98.7654321');
    });
});
