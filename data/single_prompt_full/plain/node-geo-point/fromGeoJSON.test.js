const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromGeoJSON', function() {
    it('should create a GeoPoint from valid GeoJSON Point', function() {
        const validGeoJSON = {
            type: 'Point',
            coordinates: [12.34, 56.78]
        };
        const point = geo_point.GeoPoint.fromGeoJSON(validGeoJSON);
        assert.strictEqual(point.longitude, 12.34);
        assert.strictEqual(point.latitude, 56.78);
    });

    it('should throw TypeError when argument is not an object', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON(null);
        }, {
            name: 'TypeError',
            message: 'GeoPoint: Argument must be an object'
        });

        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON('not an object');
        }, {
            name: 'TypeError',
            message: 'GeoPoint: Argument must be an object'
        });
    });

    it('should throw TypeError when object lacks type or coordinates', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({});
        }, {
            name: 'TypeError',
            message: 'Object must have type and coordinates'
        });

        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({ type: 'Point' });
        }, {
            name: 'TypeError',
            message: 'Object must have type and coordinates'
        });

        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({ coordinates: [1, 2] });
        }, {
            name: 'TypeError',
            message: 'Object must have type and coordinates'
        });
    });

    it('should throw TypeError when type is not Point', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Polygon',
                coordinates: [1, 2]
            });
        }, {
            name: 'TypeError',
            message: 'The value of type should be \'Point\''
        });
    });

    it('should throw TypeError when coordinates is not an array or has wrong length', function() {
        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Point',
                coordinates: 'not an array'
            });
        }, {
            name: 'TypeError',
            message: 'coordinates must be an array and contain 2 elements'
        });

        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Point',
                coordinates: [1]
            });
        }, {
            name: 'TypeError',
            message: 'coordinates must be an array and contain 2 elements'
        });

        assert.throws(() => {
            geo_point.GeoPoint.fromGeoJSON({
                type: 'Point',
                coordinates: [1, 2, 3]
            });
        }, {
            name: 'TypeError',
            message: 'coordinates must be an array and contain 2 elements'
        });
    });
});
