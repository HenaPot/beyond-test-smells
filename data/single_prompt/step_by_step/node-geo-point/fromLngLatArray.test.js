const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.fromLngLatArray', function() {
    it('should create GeoPoint from valid [lng, lat] array', function() {
        const point = GeoPoint.fromLngLatArray([-73.935242, 40.730610]);
        assert(point instanceof GeoPoint);
        assert.strictEqual(point.lat, 40.730610);
        assert.strictEqual(point.lng, -73.935242);
    });

    it('should throw error for empty array', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray([]);
        }, Error);
    });

    it('should throw error for array with one element', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray([-73.935242]);
        }, Error);
    });

    it('should throw error for array with non-number values', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray(['a', 'b']);
        }, Error);
        assert.throws(() => {
            GeoPoint.fromLngLatArray([null, undefined]);
        }, Error);
    });

    it('should throw error for array with more than 2 elements', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray([1, 2, 3]);
        }, Error);
    });

    it('should throw error for null input', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray(null);
        }, Error);
    });

    it('should throw error for undefined input', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray(undefined);
        }, Error);
    });

    it('should throw error for non-array input', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray('not an array');
        }, Error);
        assert.throws(() => {
            GeoPoint.fromLngLatArray(123);
        }, Error);
        assert.throws(() => {
            GeoPoint.fromLngLatArray({});
        }, Error);
    });
});
