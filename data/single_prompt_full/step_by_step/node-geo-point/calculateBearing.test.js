const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.calculateBearing', function() {
    const GeoPoint = geo_point.GeoPoint;

    // Helper function to compare floating point numbers with precision
    function almostEqual(actual, expected, epsilon = 1e-6) {
        return Math.abs(actual - expected) < epsilon;
    }

    it('should return 0° for bearing due North', function() {
        const point1 = new GeoPoint(45, -75);
        const point2 = new GeoPoint(46, -75);
        const bearing = point1.calculateBearing(point2);
        assert.ok(almostEqual(bearing, 0), `Expected ~0°, got ${bearing}°`);
    });

    it('should return 90° for bearing due East', function() {
        const point1 = new GeoPoint(45, -75);
        const point2 = new GeoPoint(45, -74);
        const bearing = point1.calculateBearing(point2);
        assert.ok(almostEqual(bearing, 90), `Expected ~90°, got ${bearing}°`);
    });

    it('should return 180° for bearing due South', function() {
        const point1 = new GeoPoint(45, -75);
        const point2 = new GeoPoint(44, -75);
        const bearing = point1.calculateBearing(point2);
        assert.ok(almostEqual(bearing, 180), `Expected ~180°, got ${bearing}°`);
    });

    it('should return 270° for bearing due West', function() {
        const point1 = new GeoPoint(45, -75);
        const point2 = new GeoPoint(45, -76);
        const bearing = point1.calculateBearing(point2);
        assert.ok(almostEqual(bearing, 270), `Expected ~270°, got ${bearing}°`);
    });

    it('should return correct bearing for NE direction', function() {
        const point1 = new GeoPoint(0, 0);
        const point2 = new GeoPoint(1, 1);
        const bearing = point1.calculateBearing(point2);
        assert.ok(almostEqual(bearing, 45), `Expected ~45°, got ${bearing}°`);
    });

    it('should handle same point (undefined bearing)', function() {
        const point1 = new GeoPoint(45, -75);
        const bearing = point1.calculateBearing(point1);
        // While technically undefined, the function returns 0
        assert.equal(bearing, 0);
    });

    it('should handle antipodal points (exactly opposite)', function() {
        const point1 = new GeoPoint(45, -75);
        const point2 = new GeoPoint(-45, 105);
        const bearing = point1.calculateBearing(point2);
        // Bearing from point1 to its antipode point2 should be South-ish
        assert.ok(bearing >= 170 && bearing <= 190, `Expected ~180°, got ${bearing}°`);
    });

    it('should handle points near North pole', function() {
        const point1 = new GeoPoint(89, 0);
        const point2 = new GeoPoint(89, 90);
        const bearing = point1.calculateBearing(point2);
        assert.ok(almostEqual(bearing, 90), `Expected ~90°, got ${bearing}°`);
    });

    it('should handle crossing date line', function() {
        const point1 = new GeoPoint(45, 179);
        const point2 = new GeoPoint(45, -179);
        const bearing = point1.calculateBearing(point2);
        assert.ok(almostEqual(bearing, 90), `Expected ~90°, got ${bearing}°`);
    });

    it('should handle points in southern hemisphere', function() {
        const point1 = new GeoPoint(-45, -75);
        const point2 = new GeoPoint(-45, -74);
        const bearing = point1.calculateBearing(point2);
        assert.ok(almostEqual(bearing, 90), `Expected ~90°, got ${bearing}°`);
    });
});
