const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.calculateDistance', function() {
    it('should calculate distance between two valid points', function() {
        // Known distance between Paris and Berlin is ~878km
        const paris = new geo_point.GeoPoint(48.8566, 2.3522);
        const berlin = new geo_point.GeoPoint(52.5200, 13.4050);
        const distance = paris.calculateDistance(berlin);
        assert.ok(Math.abs(distance - 878000) < 10000, 'Distance should be approximately 878km');
    });

    it('should return 0 for the same point', function() {
        const point1 = new geo_point.GeoPoint(40.7128, -74.0060);
        const point2 = new geo_point.GeoPoint(40.7128, -74.0060);
        assert.strictEqual(point1.calculateDistance(point2), 0);
    });

    it('should handle points at opposite sides of the globe', function() {
        const point1 = new geo_point.GeoPoint(0, 0);
        const point2 = new geo_point.GeoPoint(0, 180);
        const distance = point1.calculateDistance(point2);
        const expected = Math.PI * 6371392.896; // Half circumference
        assert.ok(Math.abs(distance - expected) < 1, 'Should be approximately half Earth circumference');
    });

    it('should handle polar points', function() {
        const northPole = new geo_point.GeoPoint(90, 0);
        const southPole = new geo_point.GeoPoint(-90, 0);
        const distance = northPole.calculateDistance(southPole);
        const expected = Math.PI * 6371392.896; // Full polar circumference
        assert.ok(Math.abs(distance - expected) < 1, 'Should be approximately Earth polar circumference');
    });

    it('should throw for invalid points (missing coordinates)', function() {
        const validPoint = new geo_point.GeoPoint(0, 0);
        const invalidPoint = {latitude: 0}; // missing longitude
        
        assert.throws(() => {
            validPoint.calculateDistance(invalidPoint);
        }, /Invalid point/);
    });

    it('should handle coordinate values outside normal ranges', function() {
        // Longitude beyond 180 should be equivalent to (value % 360)
        const point1 = new geo_point.GeoPoint(0, 0);
        const point2 = new geo_point.GeoPoint(0, 185); // equivalent to -175
        const point3 = new geo_point.GeoPoint(0, -175);
        
        const distance1 = point1.calculateDistance(point2);
        const distance2 = point1.calculateDistance(point3);
        assert.ok(Math.abs(distance1 - distance2) < 1);
    });

    it('should throw for non-numeric coordinates', function() {
        const validPoint = new geo_point.GeoPoint(0, 0);
        const invalidPoint = {latitude: 'abc', longitude: 'xyz'};
        
        assert.throws(() => {
            validPoint.calculateDistance(invalidPoint);
        }, /Invalid point/);
    });
});
