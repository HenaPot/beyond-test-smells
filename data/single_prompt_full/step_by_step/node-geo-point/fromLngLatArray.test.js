const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.fromLngLatArray', function() {
    it('should create a GeoPoint from valid [lng, lat] array', function() {
        const point = GeoPoint.fromLngLatArray([-73.935242, 40.730610]);
        assert.strictEqual(point.latitude, 40.730610);
        assert.strictEqual(point.longitude, -73.935242);
    });

    it('should maintain coordinate precision', function() {
        const point = GeoPoint.fromLngLatArray([123.456789, -45.678901]);
        assert.strictEqual(point.latitude, -45.678901);
        assert.strictEqual(point.longitude, 123.456789);
    });

    it('should throw error for empty array', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray([]);
        }, TypeError);
    });

    it('should throw error for array with only one element', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray([120]);
        }, TypeError);
    });

    it('should throw error for array with more than two elements', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray([120, 30, 100]);
        }, TypeError);
    });

    it('should throw error for non-array input', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray('120,30');
        }, TypeError);
        
        assert.throws(() => {
            GeoPoint.fromLngLatArray({ lng: 120, lat: 30 });
        }, TypeError);
    });

    it('should throw error for non-number coordinates', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray(['120', '30']);
        }, TypeError);
        
        assert.throws(() => {
            GeoPoint.fromLngLatArray([NaN, 30]);
        }, TypeError);
    });

    it('should throw error for null/undefined values', function() {
        assert.throws(() => {
            GeoPoint.fromLngLatArray([null, 30]);
        }, TypeError);
        
        assert.throws(() => {
            GeoPoint.fromLngLatArray([120, undefined]);
        }, TypeError);
    });
});
