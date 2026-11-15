const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.calculateBearing', function() {
    it('should return 0 for bearing due north', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(41.0, -75.0); // Directly north
        const bearing = point1.calculateBearing(point1, point2);
        assert.strictEqual(Math.round(bearing), 0);
    });

    it('should return 90 for bearing due east', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(40.0, -74.0); // Directly east
        const bearing = point1.calculateBearing(point1, point2);
        assert.strictEqual(Math.round(bearing), 90);
    });

    it('should return 180 for bearing due south', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(39.0, -75.0); // Directly south
        const bearing = point1.calculateBearing(point1, point2);
        assert.strictEqual(Math.round(bearing), 180);
    });

    it('should return 270 for bearing due west', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(40.0, -76.0); // Directly west
        const bearing = point1.calculateBearing(point1, point2);
        assert.strictEqual(Math.round(bearing), 270);
    });

    it('should return 45 for bearing northeast', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(41.0, -74.0); // Northeast
        const bearing = point1.calculateBearing(point1, point2);
        assert.strictEqual(Math.round(bearing), 45);
    });

    it('should return correct bearing for antipodal points', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(-40.0, 105.0); // Antipodal point
        const bearing = point1.calculateBearing(point1, point2);
        // Bearing to antipodal point is theoretically undefined, but function should return something
        assert.ok(bearing >= 0 && bearing <= 360);
    });

    it('should handle same point (return 0)', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const bearing = point1.calculateBearing(point1, point1);
        assert.strictEqual(Math.round(bearing), 0);
    });

    it('should return values between 0 and 360 degrees', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(-40.0, 75.0);
        const bearing = point1.calculateBearing(point1, point2);
        assert.ok(bearing >= 0 && bearing < 360);
    });
});
