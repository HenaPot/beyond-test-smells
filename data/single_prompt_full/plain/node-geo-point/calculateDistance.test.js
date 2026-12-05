const assert = require('assert');
const geo_point = require('geo-point');

describe('GeoPoint.calculateDistance', function() {
    it('should calculate distance between two identical points as 0', function() {
        const point1 = new geo_point.GeoPoint(40.7128, -74.0060); // New York
        const point2 = new geo_point.GeoPoint(40.7128, -74.0060); // Same as point1
        const distance = point1.calculateDistance(point1, point2);
        assert.strictEqual(distance, 0);
    });

    it('should calculate distance between New York and Los Angeles approximately', function() {
        const ny = new geo_point.GeoPoint(40.7128, -74.0060); // New York
        const la = new geo_point.GeoPoint(34.0522, -118.2437); // Los Angeles
        const distance = ny.calculateDistance(ny, la);
        // Expected distance is approximately 3935 km ± 50 km
        assert.ok(distance > 3885000 && distance < 3985000, 
            `Distance ${distance} not within expected range`);
    });

    it('should calculate distance between London and Paris approximately', function() {
        const london = new geo_point.GeoPoint(51.5074, -0.1278);
        const paris = new geo_point.GeoPoint(48.8566, 2.3522);
        const distance = london.calculateDistance(london, paris);
        // Expected distance is approximately 343 km ± 10 km
        assert.ok(distance > 333000 && distance < 353000,
            `Distance ${distance} not within expected range`);
    });

    it('should calculate distance across the equator correctly', function() {
        const point1 = new geo_point.GeoPoint(0, 0);
        const point2 = new geo_point.GeoPoint(10, 0);
        const distance = point1.calculateDistance(point1, point2);
        // 10 degrees of latitude is approximately 1113.2 km
        assert.ok(distance > 1112000 && distance < 1114000,
            `Distance ${distance} not within expected range`);
    });

    it('should calculate distance across the international date line', function() {
        const point1 = new geo_point.GeoPoint(0, 179);
        const point2 = new geo_point.GeoPoint(0, -179);
        const distance = point1.calculateDistance(point1, point2);
        // Distance should be about 222.6 km (not the long way around)
        assert.ok(distance > 222000 && distance < 223000,
            `Distance ${distance} not within expected range`);
    });

    it('should handle antipodal points (exactly opposite on the globe)', function() {
        const point1 = new geo_point.GeoPoint(45, 0);
        const point2 = new geo_point.GeoPoint(-45, 180);
        const distance = point1.calculateDistance(point1, point2);
        // Earth's circumference is about 40,075 km, so half should be ~20,037 km
        const expectedDistance = Math.PI * 6371392.896; // Half circumference in meters
        assert.ok(Math.abs(distance - expectedDistance) < 1000,
            `Distance ${distance} not close enough to expected ${expectedDistance}`);
    });
});
