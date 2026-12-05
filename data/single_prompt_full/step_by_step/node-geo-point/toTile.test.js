const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.toTile', function() {
    const GeoPoint = geo_point.GeoPoint;

    it('should convert to tile coordinates at zoom level 0', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({latitude: 0, longitude: 0}, 0);
        assert.deepStrictEqual(result, {x: 0, y: 0});

        const point2 = new GeoPoint(85, -180);
        const result2 = point2.toTile({latitude: 85, longitude: -180}, 0);
        assert.deepStrictEqual(result2, {x: 0, y: 0});

        const point3 = new GeoPoint(-85, 180);
        const result3 = point3.toTile({latitude: -85, longitude: 180}, 0);
        assert.deepStrictEqual(result3, {x: 1, y: 1});
    });

    it('should convert to correct tile coordinates at zoom level 1', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({latitude: 0, longitude: 0}, 1);
        assert.deepStrictEqual(result, {x: 1, y: 1});

        const point2 = new GeoPoint(85, -180);
        const result2 = point2.toTile({latitude: 85, longitude: -180}, 1);
        assert.deepStrictEqual(result2, {x: 0, y: 0});

        const point3 = new GeoPoint(-85, 180);
        const result3 = point3.toTile({latitude: -85, longitude: 180}, 1);
        assert.deepStrictEqual(result3, {x: 3, y: 3});
    });

    it('should handle coordinates at tile boundaries', function() {
        const point = new GeoPoint(0, 0);
        // Test equator and prime meridian at zoom 2
        const result = point.toTile({latitude: 0, longitude: 0}, 2);
        assert.deepStrictEqual(result, {x: 2, y: 2});

        // Test 180/-180 boundary
        const point2 = new GeoPoint(0, -180);
        const result2 = point2.toTile({latitude: 0, longitude: -180}, 2);
        assert.deepStrictEqual(result2, {x: 0, y: 2});
    });

    it('should handle coordinates near poles', function() {
        // North pole
        const point = new GeoPoint(85, 0);
        const result = point.toTile({latitude: 85, longitude: 0}, 2);
        assert.strictEqual(result.y, 0);

        // South pole
        const point2 = new GeoPoint(-85, 0);
        const result2 = point2.toTile({latitude: -85, longitude: 0}, 2);
        assert.strictEqual(result2.y, 3);
    });

    it('should throw error for invalid coordinates', function() {
        const point = new GeoPoint(0, 0);
        assert.throws(() => point.toTile({latitude: 91, longitude: 0}, 1), Error);
        assert.throws(() => point.toTile({latitude: -91, longitude: 0}, 1), Error);
        assert.throws(() => point.toTile({latitude: 0, longitude: 181}, 1), Error);
        assert.throws(() => point.toTile({latitude: 0, longitude: -181}, 1), Error);
    });

    it('should throw error for invalid zoom level', function() {
        const point = new GeoPoint(0, 0);
        assert.throws(() => point.toTile({latitude: 0, longitude: 0}, -1), Error);
        assert.throws(() => point.toTile({latitude: 0, longitude: 0}, 'a'), Error);
        assert.throws(() => point.toTile({latitude: 0, longitude: 0}, null), Error);
    });

    it('should throw error for invalid coordinate object', function() {
        const point = new GeoPoint(0, 0);
        assert.throws(() => point.toTile(null, 1), Error);
        assert.throws(() => point.toTile(undefined, 1), Error);
        assert.throws(() => point.toTile({}, 1), Error);
        assert.throws(() => point.toTile({latitude: 0}, 1), Error);
        assert.throws(() => point.toTile({longitude: 0}, 1), Error);
    });
});
