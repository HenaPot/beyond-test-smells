const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.calculateDistance', function() {
    // Helper for approximate equality checks (meters)
    function approxEqual(actual, expected, epsilon = 1) {
        return Math.abs(actual - expected) <= epsilon;
    }

    // Known distances (in meters) for verification
    const STATUE_OF_LIBERTY = new GeoPoint(40.6892, -74.0445);
    const EIFFEL_TOWER = new GeoPoint(48.8584, 2.2945);
    const KNOWN_DISTANCE = 5837000; // Approx distance between the two landmarks

    it('should calculate distance between two distinct points', function() {
        const distance = GeoPoint.calculateDistance(STATUE_OF_LIBERTY, EIFFEL_TOWER);
        assert.ok(approxEqual(distance, KNOWN_DISTANCE, 10000), 
            `Expected ~${KNOWN_DISTANCE}m, got ${distance}m`);
    });

    it('should return 0 for identical points', function() {
        const point = new GeoPoint(34.0522, -118.2437);
        assert.strictEqual(GeoPoint.calculateDistance(point, point), 0);
    });

    it('should handle antipodal points (half Earth circumference)', function() {
        const point1 = new GeoPoint(0, 0);
        const point2 = new GeoPoint(0, 180);
        const distance = GeoPoint.calculateDistance(point1, point2);
        const halfCircumference = Math.PI * 6371392.896; // ~20037508m
        assert.ok(approxEqual(distance, halfCircumference, 1000));
    });

    it('should handle points near poles', function() {
        const northPole = new GeoPoint(90, 0);
        const nearNorthPole = new GeoPoint(89.999, 0);
        const distance = GeoPoint.calculateDistance(northPole, nearNorthPole);
        assert.ok(approxEqual(distance, 111, 1)); // ~111 meters per degree
    });

    it('should handle date line crossing', function() {
        const point1 = new GeoPoint(0, 179.999);
        const point2 = new GeoPoint(0, -179.999);
        const distance = GeoPoint.calculateDistance(point1, point2);
        assert.ok(approxEqual(distance, 222, 1)); // ~222 meters apart
    });

    it('should throw for invalid point objects', function() {
        const validPoint = new GeoPoint(0, 0);
        assert.throws(() => GeoPoint.calculateDistance(null, validPoint));
        assert.throws(() => GeoPoint.calculateDistance(validPoint, undefined));
        assert.throws(() => GeoPoint.calculateDistance({}, validPoint));
    });

    it('should throw for invalid coordinates', function() {
        const validPoint = new GeoPoint(0, 0);
        assert.throws(() => GeoPoint.calculateDistance(
            new GeoPoint(91, 0), validPoint)); // Invalid latitude
        assert.throws(() => GeoPoint.calculateDistance(
            validPoint, new GeoPoint(0, 181))); // Invalid longitude
        assert.throws(() => GeoPoint.calculateDistance(
            new GeoPoint('abc', 0), validPoint)); // Non-numeric
    });

    it('should throw for missing coordinates', function() {
        const validPoint = new GeoPoint(0, 0);
        assert.throws(() => GeoPoint.calculateDistance(
            {longitude: 0}, validPoint)); // Missing latitude
        assert.throws(() => GeoPoint.calculateDistance(
            validPoint, {latitude: 0})); // Missing longitude
    });
});
