const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.fromGeoJSON', function() {
    const GeoPoint = geo_point.GeoPoint;

    it('should create GeoPoint from valid GeoJSON Point', function() {
        const geoJson = {
            type: 'Point',
            coordinates: [12.34, 56.78]
        };
        const point = GeoPoint.fromGeoJSON(geoJson);
        assert.strictEqual(point.longitude, 12.34);
        assert.strictEqual(point.latitude, 56.78);
    });

    it('should throw when input is not an object', function() {
        assert.throws(
            () => GeoPoint.fromGeoJSON('not an object'),
            { message: 'GeoPoint: Argument must be an object' }
        );
    });

    it('should throw when missing type property', function() {
        const badGeoJson = { coordinates: [1, 2] };
        assert.throws(
            () => GeoPoint.fromGeoJSON(badGeoJson),
            { message: 'Object must have type and coordinates' }
        );
    });

    it('should throw when missing coordinates property', function() {
        const badGeoJson = { type: 'Point' };
        assert.throws(
            () => GeoPoint.fromGeoJSON(badGeoJson),
            { message: 'Object must have type and coordinates' }
        );
    });

    it('should throw when type is not Point', function() {
        const badGeoJson = { type: 'Polygon', coordinates: [1, 2] };
        assert.throws(
            () => GeoPoint.fromGeoJSON(badGeoJson),
            { message: 'The value of type should be \'Point\'' }
        );
    });

    it('should throw when coordinates is not an array', function() {
        const badGeoJson = { type: 'Point', coordinates: 'not an array' };
        assert.throws(
            () => GeoPoint.fromGeoJSON(badGeoJson),
            { message: 'coordinates must be an array and contain 2 elements' }
        );
    });

    it('should throw when coordinates array has wrong length', function() {
        const badGeoJson1 = { type: 'Point', coordinates: [1] };
        const badGeoJson2 = { type: 'Point', coordinates: [1, 2, 3] };
        
        assert.throws(
            () => GeoPoint.fromGeoJSON(badGeoJson1),
            { message: 'coordinates must be an array and contain 2 elements' }
        );
        assert.throws(
            () => GeoPoint.fromGeoJSON(badGeoJson2),
            { message: 'coordinates must be an array and contain 2 elements' }
        );
    });

    it('should throw with empty object', function() {
        assert.throws(
            () => GeoPoint.fromGeoJSON({}),
            { message: 'Object must have type and coordinates' }
        );
    });

    it('should throw with null input', function() {
        assert.throws(
            () => GeoPoint.fromGeoJSON(null),
            { message: 'GeoPoint: Argument must be an object' }
        );
    });

    it('should throw with undefined input', function() {
        assert.throws(
            () => GeoPoint.fromGeoJSON(undefined),
            { message: 'GeoPoint: Argument must be an object' }
        );
    });
});
