const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.toTile', function() {
    // Test known values from OSM examples
    it('should convert coordinates to correct tile at zoom 0', function() {
        const gp = new GeoPoint(0, 0);
        const tile = gp.toTile(0);
        assert.deepStrictEqual(tile, { x: 0, y: 0 });
    });

    it('should convert coordinates to correct tile at zoom 1', function() {
        const gp = new GeoPoint(0, 0);
        const tile = gp.toTile(1);
        assert.deepStrictEqual(tile, { x: 1, y: 1 });
    });

    it('should handle coordinates near the international date line', function() {
        const gp = new GeoPoint(0, 179.999);
        const tile = gp.toTile(1);
        assert.deepStrictEqual(tile, { x: 1, y: 1 });
    });

    it('should handle coordinates near the north pole', function() {
        const gp = new GeoPoint(85.0511, 0); // Max valid latitude
        const tile = gp.toTile(1);
        assert.deepStrictEqual(tile, { x: 1, y: 0 });
    });

    it('should handle coordinates near the south pole', function() {
        const gp = new GeoPoint(-85.0511, 0); // Min valid latitude
        const tile = gp.toTile(1);
        assert.deepStrictEqual(tile, { x: 1, y: 1 });
    });

    it('should return different tiles for different zoom levels', function() {
        const gp = new GeoPoint(51.5, 0);
        const tile1 = gp.toTile(10);
        const tile2 = gp.toTile(11);
        assert.notDeepStrictEqual(tile1, tile2);
    });

    // Error cases
    it('should throw on invalid coordinate (non-number)', function() {
        const gp = new GeoPoint(0, 0);
        assert.throws(() => gp.toTile('invalid'), TypeError);
    });

    it('should throw on invalid coordinate (out of range)', function() {
        const gp = new GeoPoint(91, 0); // Invalid latitude
        assert.throws(() => gp.toTile(1), RangeError);
    });

    it('should throw on negative zoom level', function() {
        const gp = new GeoPoint(0, 0);
        assert.throws(() => gp.toTile(-1), RangeError);
    });

    it('should throw on non-integer zoom level', function() {
        const gp = new GeoPoint(0, 0);
        assert.throws(() => gp.toTile(1.5), TypeError);
    });

    // Boundary conditions
    it('should handle coordinates exactly at tile boundaries', function() {
        const gp = new GeoPoint(0, 180);
        const tile = gp.toTile(1);
        assert.deepStrictEqual(tile, { x: 2, y: 1 });
    });

    it('should handle max valid latitude', function() {
        const gp = new GeoPoint(85.0511, 0);
        const tile = gp.toTile(0);
        assert.deepStrictEqual(tile, { x: 0, y: 0 });
    });
});
