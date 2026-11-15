const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.calculateDestination', function() {
    // Helper function for approximate equality of floats
    function almostEqual(actual, expected, epsilon = 1e-6) {
        return Math.abs(actual - expected) < epsilon;
    }

    it('should calculate due north movement', function() {
        const start = new GeoPoint(0, 0);
        const distance = 111.32; // ~1 degree latitude
        const result = start.calculateDestination(start, distance, 0);
        assert.ok(almostEqual(result.latitude, 1));
        assert.ok(almostEqual(result.longitude, 0));
    });

    it('should calculate due east movement at equator', function() {
        const start = new GeoPoint(0, 0);
        const distance = 111.32; // ~1 degree longitude at equator
        const result = start.calculateDestination(start, distance, 90);
        assert.ok(almostEqual(result.latitude, 0));
        assert.ok(almostEqual(result.longitude, 1));
    });

    it('should wrap longitude correctly when crossing 180°', function() {
        const start = new GeoPoint(0, 179);
        const distance = 222.64; // ~2 degrees longitude at equator
        const result = start.calculateDestination(start, distance, 90);
        assert.ok(almostEqual(result.longitude, -179));
    });

    it('should return same point for zero distance', function() {
        const start = new GeoPoint(40.7128, -74.0060); // NYC
        const result = start.calculateDestination(start, 0, 45);
        assert.ok(almostEqual(result.latitude, start.latitude));
        assert.ok(almostEqual(result.longitude, start.longitude));
    });

    it('should handle movement near north pole', function() {
        const start = new GeoPoint(89.9, 0);
        const distance = 111.32; // ~1 degree of latitude
        const result = start.calculateDestination(start, distance, 0);
        assert.ok(result.latitude > 89.9);
        assert.ok(result.latitude <= 90);
    });

    it('should calculate due south movement from north pole', function() {
        const start = new GeoPoint(90, 0);
        const distance = 111.32; // ~1 degree
        const result = start.calculateDestination(start, distance, 180);
        assert.ok(almostEqual(result.latitude, 89));
        // Longitude can be anything when moving south from pole
    });

    it('should calculate antipodal point correctly', function() {
        const start = new GeoPoint(0, 0);
        const distance = 20015.086796; // Half Earth circumference
        const result = start.calculateDestination(start, distance, 90);
        assert.ok(almostEqual(Math.abs(result.latitude), 0));
        assert.ok(almostEqual(Math.abs(result.longitude), 180));
    });

    it('should throw error for invalid distance', function() {
        const start = new GeoPoint(0, 0);
        assert.throws(() => {
            start.calculateDestination(start, 'invalid', 0);
        }, TypeError);
    });

    it('should throw error for invalid bearing', function() {
        const start = new GeoPoint(0, 0);
        assert.throws(() => {
            start.calculateDestination(start, 100, 'invalid');
        }, TypeError);
    });

    it('should throw error for invalid coordinate', function() {
        const start = new GeoPoint(0, 0);
        assert.throws(() => {
            start.calculateDestination({lat: 'invalid', lon: 'invalid'}, 100, 0);
        }, TypeError);
    });

    it('should handle negative bearing by converting to positive equivalent', function() {
        const start = new GeoPoint(0, 0);
        const distance = 111.32; // ~1 degree
        const posResult = start.calculateDestination(start, distance, -90);
        const negResult = start.calculateDestination(start, distance, 270);
        assert.ok(almostEqual(posResult.latitude, negResult.latitude));
        assert.ok(almostEqual(posResult.longitude, negResult.longitude));
    });
});
