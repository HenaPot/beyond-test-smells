const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromGeoJSON', function() {
    it('should create a GeoPoint from valid GeoJSON Point', function() {
        const validGeoJSON = {
            type: 'Point',
            coordinates: [12.34, 56.78]
        };
        const point = geo_point.GeoPoint.fromGeoJSON(validGeoJSON);
        assert.strictEqual(point.longitude(), 12.34);
        assert.strictEqual(point.latitude(), 56.78);
    });

    it('should throw TypeError when argument is not an object', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON(null);
        }, TypeError);
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON('string');
        }, TypeError);
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON(123);
        }, TypeError);
    });

    it('should throw TypeError when object lacks type or coordinates', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({});
        }, TypeError);
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({ type: 'Point' });
        }, TypeError);
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({ coordinates: [1, 2] });
        }, TypeError);
    });

    it('should throw TypeError when type is not "Point"', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Polygon',
                coordinates: [1, 2]
            });
        }, TypeError);
    });

    it('should throw TypeError when coordinates is not an array of 2 elements', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Point',
                coordinates: 'not an array'
            });
        }, TypeError);
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Point',
                coordinates: [1]
            });
        }, TypeError);
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Point',
                coordinates: [1, 2, 3]
            });
        }, TypeError);
    });
});
