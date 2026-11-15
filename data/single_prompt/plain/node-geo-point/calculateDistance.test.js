const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.calculateDistance', function() {
    // Helper function to compare floating point numbers with tolerance
    function almostEqual(actual, expected, tolerance = 0.1) {
        return Math.abs(actual - expected) < tolerance;
    }

    it('should calculate distance between two identical points as 0', function() {
        const point = { latitude: 40.7128, longitude: -74.0060 };
        const result = geo_point.GeoPoint.calculateDistance(point, point);
        assert.strictEqual(result, 0);
    });

    it('should calculate distance between two points in NYC', function() {
        const point1 = { latitude: 40.7128, longitude: -74.0060 }; // NYC
        const point2 = { latitude: 40.7580, longitude: -73.9855 }; // Times Square
        const result = geo_point.GeoPoint.calculateDistance(point1, point2);
        assert.ok(almostEqual(result, 5120), `Expected ~5120 meters, got ${result}`);
    });

    it('should calculate distance between two points across the equator', function() {
        const point1 = { latitude: 10, longitude: 0 };
        const point2 = { latitude: -10, longitude: 0 };
        const result = geo_point.GeoPoint.calculateDistance(point1, point2);
        assert.ok(almostEqual(result, 2223898.5), `Expected ~2223898.5 meters, got ${result}`);
    });

    it('should calculate distance between two points across the international date line', function() {
        const point1 = { latitude: 0, longitude: 179 };
        const point2 = { latitude: 0, longitude: -179 };
        const result = geo_point.GeoPoint.calculateDistance(point1, point2);
        assert.ok(almostEqual(result, 222389.8), `Expected ~222389.8 meters, got ${result}`);
    });

    it('should handle north pole to south pole distance', function() {
        const point1 = { latitude: 90, longitude: 0 };
        const point2 = { latitude: -90, longitude: 0 };
        const result = geo_point.GeoPoint.calculateDistance(point1, point2);
        const expected = Math.PI * 6371392.896;
        assert.ok(almostEqual(result, expected), `Expected ~${expected} meters, got ${result}`);
    });

    it('should handle points with same longitude but different latitude', function() {
        const point1 = { latitude: 0, longitude: 0 };
        const point2 = { latitude: 1, longitude: 0 };
        const result = geo_point.GeoPoint.calculateDistance(point1, point2);
        assert.ok(almostEqual(result, 111319.5), `Expected ~111319.5 meters, got ${result}`);
    });

    it('should handle points with same latitude but different longitude', function() {
        const point1 = { latitude: 0, longitude: 0 };
        const point2 = { latitude: 0, longitude: 1 };
        const result = geo_point.GeoPoint.calculateDistance(point1, point2);
        assert.ok(almostEqual(result, 111319.5), `Expected ~111319.5 meters, got ${result}`);
    });
});
