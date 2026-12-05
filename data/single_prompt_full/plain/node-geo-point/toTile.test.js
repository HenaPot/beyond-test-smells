const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.toTile', function() {
    const GeoPoint = geo_point.GeoPoint;

    it('should return correct tile coordinates for zoom level 0', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: 0 }, 0);
        assert.deepStrictEqual(result, { x: 0, y: 0 });
    });

    it('should return correct tile coordinates for zoom level 1', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: 0 }, 1);
        assert.deepStrictEqual(result, { x: 1, y: 1 });
    });

    it('should return correct tile coordinates for zoom level 2', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: 0 }, 2);
        assert.deepStrictEqual(result, { x: 2, y: 2 });
    });

    it('should return correct tile coordinates for a point in London', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({ latitude: 51.5074, longitude: -0.1278 }, 10);
        assert.deepStrictEqual(result, { x: 511, y: 340 });
    });

    it('should return correct tile coordinates for a point in New York', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({ latitude: 40.7128, longitude: -74.0060 }, 10);
        assert.deepStrictEqual(result, { x: 241, y: 391 });
    });

    it('should return correct tile coordinates for a point in Tokyo', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({ latitude: 35.6762, longitude: 139.6503 }, 10);
        assert.deepStrictEqual(result, { x: 924, y: 420 });
    });

    it('should handle negative coordinates correctly', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({ latitude: -33.8688, longitude: 151.2093 }, 10);
        assert.deepStrictEqual(result, { x: 1074, y: 733 });
    });

    it('should handle maximum zoom level', function() {
        const point = new GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: 0 }, 18);
        assert.deepStrictEqual(result, { x: 131072, y: 131072 });
    });

    it('should throw error when zoom level is negative', function() {
        const point = new GeoPoint(0, 0);
        assert.throws(() => {
            point.toTile({ latitude: 0, longitude: 0 }, -1);
        }, /Error/);
    });
});
