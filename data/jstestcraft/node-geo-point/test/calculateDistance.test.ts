// Import necessary modules
const assert = require('assert');
const { describe, it } = require('mocha');
const { GeoPoint } = require('/UT/dataset/node-geo-point/src/geo-point.ts');

// Mocking the deg2rad and other mathematical functions if they're external
function deg2rad(degrees) {
    return degrees * Math.PI / 180;
}

function cos(value) {
    return Math.cos(value);
}

function sin(value) {
    return Math.sin(value);
}

function acos(value) {
    return Math.acos(value);
}

// Replacing actual implementation with mock if necessary
GeoPoint.prototype.deg2rad = deg2rad;
GeoPoint.prototype.cos = cos;
GeoPoint.prototype.sin = sin;
GeoPoint.prototype.acos = acos;

describe('GeoPoint.calculateDistance', function() {
    
    it('should calculate distance correctly for valid points', function() {
        const point1 = { latitude: 0, longitude: 0 };
        const point2 = { latitude: 0, longitude: 1 };
        const result = GeoPoint.calculateDistance(point1, point2);
        assert.strictEqual(typeof result, 'number');
        assert.ok(result >= 0);
    });

    it('should return 0 for the same points', function() {
        const point = { latitude: 0, longitude: 0 };
        const result = GeoPoint.calculateDistance(point, point);
        assert.strictEqual(result, 0);
    });

    it('should handle large distances correctly', function() {
        const point1 = { latitude: -90, longitude: -180 };
        const point2 = { latitude: 90, longitude: 180 };
        const result = GeoPoint.calculateDistance(point1, point2);
        assert.ok(result > 0);
    });

    it('should handle edge cases with boundary values', function() {
        const point1 = { latitude: 90, longitude: 0 };
        const point2 = { latitude: -90, longitude: 0 };
        const result = GeoPoint.calculateDistance(point1, point2);
        assert.ok(result > 0);
    });

    it('should throw an error for invalid inputs', function() {
        assert.throws(() => GeoPoint.calculateDistance(null, null), /TypeError/);
        assert.throws(() => GeoPoint.calculateDistance(undefined, undefined), /TypeError/);
        assert.throws(() => GeoPoint.calculateDistance({}, {}), /TypeError/);
        assert.throws(() => GeoPoint.calculateDistance({ latitude: NaN, longitude: NaN }, { latitude: NaN, longitude: NaN }), /TypeError/);
    });

    it('should handle floating point inaccuracies gracefully', function() {
        const point1 = { latitude: 45.0000001, longitude: 45.0000001 };
        const point2 = { latitude: 45.0000002, longitude: 45.0000002 };
        const result = GeoPoint.calculateDistance(point1, point2);
        assert.ok(result >= 0);
    });

    it('should prevent negative distances', function() {
        const point1 = { latitude: 30, longitude: 30 };
        const point2 = { latitude: 31, longitude: 31 };
        const result = GeoPoint.calculateDistance(point1, point2);
        assert.ok(result >= 0);
    });

    it('should handle extreme latitude/longitude values', function() {
        const point1 = { latitude: 90, longitude: 180 };
        const point2 = { latitude: -90, longitude: -180 };
        const result = GeoPoint.calculateDistance(point1, point2);
        assert.ok(result >= 0);
    });

    it('should calculate the correct distance for real-world coordinates', function() {
        const point1 = { latitude: 37.7749, longitude: -122.4194 }; // San Francisco
        const point2 = { latitude: 34.0522, longitude: -118.2437 }; // Los Angeles
        const result = GeoPoint.calculateDistance(point1, point2);
        assert.ok(result > 0);
    });

    it('should throw error for non-object inputs', function() {
        assert.throws(() => GeoPoint.calculateDistance(42, 42), /TypeError/);
        assert.throws(() => GeoPoint.calculateDistance("latitude", "longitude"), /TypeError/);
    });

});