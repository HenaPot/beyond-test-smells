const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.fromLatLngArray', function() {
    it('should create GeoPoint from valid [lat,lng] array', function() {
        const validArray = [40.7128, -74.0060]; // NYC coordinates
        const point = GeoPoint.fromLatLngArray(validArray);
        assert(point instanceof GeoPoint);
        assert.strictEqual(point.lat, validArray[0]);
        assert.strictEqual(point.lng, validArray[1]);
    });

    it('should handle boundary coordinate values', function() {
        const maxValues = [90, 180];
        const minValues = [-90, -180];
        
        const maxPoint = GeoPoint.fromLatLngArray(maxValues);
        assert.strictEqual(maxPoint.lat, maxValues[0]);
        assert.strictEqual(maxPoint.lng, maxValues[1]);
        
        const minPoint = GeoPoint.fromLatLngArray(minValues);
        assert.strictEqual(minPoint.lat, minValues[0]);
        assert.strictEqual(minPoint.lng, minValues[1]);
    });

    it('should throw error for non-array input', function() {
        assert.throws(() => GeoPoint.fromLatLngArray('not an array'), Error);
        assert.throws(() => GeoPoint.fromLatLngArray(123), Error);
        assert.throws(() => GeoPoint.fromLatLngArray({}), Error);
    });

    it('should throw error for array with wrong length', function() {
        assert.throws(() => GeoPoint.fromLatLngArray([]), Error);
        assert.throws(() => GeoPoint.fromLatLngArray([40.7128]), Error);
        assert.throws(() => GeoPoint.fromLatLngArray([40.7128, -74.0060, 100]), Error);
    });

    it('should throw error for array with non-number elements', function() {
        assert.throws(() => GeoPoint.fromLatLngArray(['40.7128', '-74.0060']), Error);
        assert.throws(() => GeoPoint.fromLatLngArray([null, undefined]), Error);
        assert.throws(() => GeoPoint.fromLatLngArray([{}, []]), Error);
    });

    it('should throw error for out-of-range coordinates', function() {
        assert.throws(() => GeoPoint.fromLatLngArray([91, 0]), Error); // lat too high
        assert.throws(() => GeoPoint.fromLatLngArray([-91, 0]), Error); // lat too low
        assert.throws(() => GeoPoint.fromLatLngArray([0, 181]), Error); // lng too high
        assert.throws(() => GeoPoint.fromLatLngArray([0, -181]), Error); // lng too low
    });

    it('should throw error for undefined/null input', function() {
        assert.throws(() => GeoPoint.fromLatLngArray(), Error);
        assert.throws(() => GeoPoint.fromLatLngArray(null), Error);
    });
});
