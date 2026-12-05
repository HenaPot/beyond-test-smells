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

    it('should return correct bearing for northeast direction', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(40.5, -74.5); // Northeast
        const bearing = point1.calculateBearing(point1, point2);
        assert.ok(bearing > 0 && bearing < 90);
    });

    it('should handle crossing the antimeridian', function() {
        const point1 = new geo_point.GeoPoint(40.0, 179.9);
        const point2 = new geo_point.GeoPoint(40.0, -179.9); // Crosses 180°
        const bearing = point1.calculateBearing(point1, point2);
        assert.ok(bearing > 270 || bearing < 90);
    });

    it('should return the same bearing when points are swapped, plus 180°', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const point2 = new geo_point.GeoPoint(41.0, -74.0);
        const bearing1 = point1.calculateBearing(point1, point2);
        const bearing2 = point1.calculateBearing(point2, point1);
        assert.strictEqual(Math.round((bearing1 + 180) % 360), Math.round(bearing2 % 360));
    });

    it('should handle equal points (zero distance)', function() {
        const point1 = new geo_point.GeoPoint(40.0, -75.0);
        const bearing = point1.calculateBearing(point1, point1);
        assert.strictEqual(isNaN(bearing), false);
    });
});
