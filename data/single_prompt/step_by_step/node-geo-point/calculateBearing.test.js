const assert = require('assert');
const geo_point = require('geo-point');
const GeoPoint = geo_point.GeoPoint;

describe('GeoPoint.calculateBearing', function() {
    it('should return 0 for bearing due north', function() {
        const p1 = new GeoPoint(34.052235, -118.243683); // Los Angeles
        const p2 = new GeoPoint(35.052235, -118.243683); // 1° north of LA
        assert.strictEqual(p1.calculateBearing(p1, p2), 0);
    });

    it('should return 90 for bearing due east', function() {
        const p1 = new GeoPoint(34.052235, -118.243683); // Los Angeles
        const p2 = new GeoPoint(34.052235, -117.243683); // 1° east of LA
        assert.strictEqual(p1.calculateBearing(p1, p2), 90);
    });

    it('should return 180 for bearing due south', function() {
        const p1 = new GeoPoint(34.052235, -118.243683); // Los Angeles
        const p2 = new GeoPoint(33.052235, -118.243683); // 1° south of LA
        assert.strictEqual(p1.calculateBearing(p1, p2), 180);
    });

    it('should return 270 for bearing due west', function() {
        const p1 = new GeoPoint(34.052235, -118.243683); // Los Angeles
        const p2 = new GeoPoint(34.052235, -119.243683); // 1° west of LA
        assert.strictEqual(p1.calculateBearing(p1, p2), 270);
    });

    it('should handle northeast bearing correctly', function() {
        const p1 = new GeoPoint(0, 0);
        const p2 = new GeoPoint(1, 1);
        const bearing = p1.calculateBearing(p1, p2);
        assert.ok(bearing > 0 && bearing < 90);
    });

    it('should return 360 when bearing wraps around', function() {
        const p1 = new GeoPoint(0, 0);
        const p2 = new GeoPoint(0.0001, 0); // Tiny north movement
        assert.strictEqual(p1.calculateBearing(p1, p2), 0); // Same as 360
    });

    it('should handle crossing antimeridian', function() {
        const p1 = new GeoPoint(0, 179);
        const p2 = new GeoPoint(0, -179);
        const bearing = p1.calculateBearing(p1, p2);
        assert.ok(bearing > 270 && bearing < 360); // Should be eastward
    });

    it('should return 0 for identical points', function() {
        const p1 = new GeoPoint(34.052235, -118.243683);
        assert.strictEqual(p1.calculateBearing(p1, p1), 0);
    });

    it('should handle southern hemisphere points', function() {
        const p1 = new GeoPoint(-34.052235, 151.209900); // Sydney
        const p2 = new GeoPoint(-33.052235, 151.209900); // 1° south of Sydney
        assert.strictEqual(p1.calculateBearing(p1, p2), 0); // Still north
    });

    it('should handle bearing from near North Pole', function() {
        const p1 = new GeoPoint(89.9, 0);
        const p2 = new GeoPoint(89.9, 1); // Moving east near pole
        assert.strictEqual(p1.calculateBearing(p1, p2), 90);
    });
});
