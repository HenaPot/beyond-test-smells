const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.toTile', function() {
    it('should return correct tile coordinates for zoom level 0', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: 0 }, 0);
        assert.deepStrictEqual(result, { x: 0, y: 0 });
    });

    it('should return correct tile coordinates for zoom level 1', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: 0 }, 1);
        assert.deepStrictEqual(result, { x: 1, y: 1 });
    });

    it('should return correct tile coordinates for zoom level 2', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: 0 }, 2);
        assert.deepStrictEqual(result, { x: 2, y: 2 });
    });

    it('should return correct tile coordinates for London at zoom 10', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: 51.5074, longitude: -0.1278 }, 10);
        assert.deepStrictEqual(result, { x: 515, y: 335 });
    });

    it('should return correct tile coordinates for New York at zoom 10', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: 40.7128, longitude: -74.0060 }, 10);
        assert.deepStrictEqual(result, { x: 480, y: 384 });
    });

    it('should return correct tile coordinates for Sydney at zoom 10', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: -33.8688, longitude: 151.2093 }, 10);
        assert.deepStrictEqual(result, { x: 931, y: 651 });
    });

    it('should return correct tile coordinates for extreme north point', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: 85.0511, longitude: 0 }, 10);
        assert.deepStrictEqual(result, { x: 512, y: 0 });
    });

    it('should return correct tile coordinates for extreme south point', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: -85.0511, longitude: 0 }, 10);
        assert.deepStrictEqual(result, { x: 512, y: 1023 });
    });

    it('should return correct tile coordinates for 180° longitude', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: 180 }, 10);
        assert.deepStrictEqual(result, { x: 1023, y: 512 });
    });

    it('should return correct tile coordinates for -180° longitude', function() {
        const point = new geo_point.GeoPoint(0, 0);
        const result = point.toTile({ latitude: 0, longitude: -180 }, 10);
        assert.deepStrictEqual(result, { x: 0, y: 512 });
    });
});
