const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.calculateDestination', function() {
    // Helper function to compare coordinates with a small tolerance
    function assertApproxEqual(actual, expected, tolerance = 1e-6) {
        assert.ok(Math.abs(actual.latitude - expected.latitude) < tolerance,
            `Latitude differs by more than ${tolerance}. Expected: ${expected.latitude}, Actual: ${actual.latitude}`);
        assert.ok(Math.abs(actual.longitude - expected.longitude) < tolerance,
            `Longitude differs by more than ${tolerance}. Expected: ${expected.longitude}, Actual: ${actual.longitude}`);
    }

    it('should calculate destination moving north from equator', function() {
        const start = new GeoPoint(0, 0);
        const result = start.calculateDestination(10000, 0); // 10km north
        const expected = new GeoPoint(0.089932, 0);
        assertApproxEqual(result, expected);
    });

    it('should calculate destination moving east from equator', function() {
        const start = new GeoPoint(0, 0);
        const result = start.calculateDestination(10000, 90); // 10km east
        const expected = new GeoPoint(0, 0.089932);
        assertApproxEqual(result, expected);
    });

    it('should calculate destination moving northeast', function() {
        const start = new GeoPoint(0, 0);
        const result = start.calculateDestination(10000, 45); // 10km northeast
        const expected = new GeoPoint(0.063593, 0.063593);
        assertApproxEqual(result, expected);
    });

    it('should handle negative bearings', function() {
        const start = new GeoPoint(0, 0);
        const result = start.calculateDestination(10000, -90); // 10km west
        const expected = new GeoPoint(0, -0.089932);
        assertApproxEqual(result, expected);
    });

    it('should calculate destination from non-equatorial point', function() {
        const start = new GeoPoint(40, -100);
        const result = start.calculateDestination(50000, 135); // 50km southeast
        const expected = new GeoPoint(39.5994, -99.3254);
        assertApproxEqual(result, expected, 1e-4);
    });

    it('should handle crossing the antimeridian', function() {
        const start = new GeoPoint(0, 179);
        const result = start.calculateDestination(100000, 90); // 100km east (crosses 180°)
        const expected = new GeoPoint(0, -178.1032);
        assertApproxEqual(result, expected, 1e-4);
    });

    it('should handle very short distances', function() {
        const start = new GeoPoint(0, 0);
        const result = start.calculateDestination(1, 0); // 1m north
        const expected = new GeoPoint(0.0000089932, 0);
        assertApproxEqual(result, expected);
    });

    it('should handle string inputs for distance and bearing', function() {
        const start = new GeoPoint(0, 0);
        const result = start.calculateDestination('10000', '90'); // 10km east with string inputs
        const expected = new GeoPoint(0, 0.089932);
        assertApproxEqual(result, expected);
    });
});
