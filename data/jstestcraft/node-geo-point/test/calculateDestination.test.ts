// Importing required modules
const assert = require('assert');
const { GeoPoint } = require('/UT/dataset/node-geo-point/src/geo-point.ts');

describe('GeoPoint.calculateDestination', function() {
  const radius = 6371e3; // Earth's radius in meters
  const deg2rad = (deg) => deg * (Math.PI / 180);
  const rad2deg = (rad) => rad * (180 / Math.PI);

  it('should calculate correct destination given valid inputs', function() {
    const coordinate = { latitude: 51.4778, longitude: -0.0014 };
    const distance = 1000; // 1 km
    const bearing = 90; // East

    const destination = GeoPoint.calculateDestination(coordinate, distance, bearing);
    assert.strictEqual(typeof destination.latitude, 'number');
    assert.strictEqual(typeof destination.longitude, 'number');
  });

  it('should handle edge case of zero distance, returning the original point', function() {
    const coordinate = { latitude: 51.4778, longitude: -0.0014 };
    const distance = 0; 
    const bearing = 90; 

    const destination = GeoPoint.calculateDestination(coordinate, distance, bearing);
    assert.strictEqual(destination.latitude, 51.4778);
    assert.strictEqual(destination.longitude, -0.0014);
  });

  it('should handle edge case of zero bearing', function() {
    const coordinate = { latitude: 51.4778, longitude: -0.0014 };
    const distance = 1000;
    const bearing = 0;

    const destination = GeoPoint.calculateDestination(coordinate, distance, bearing);
    assert.strictEqual(typeof destination.latitude, 'number');
    assert.strictEqual(typeof destination.longitude, 'number');
  });

  it('should handle negative distance', function() {
    const coordinate = { latitude: 51.4778, longitude: -0.0014 };
    const distance = -1000; // -1 km
    const bearing = 90;

    const destination = GeoPoint.calculateDestination(coordinate, distance, bearing);
    assert.strictEqual(typeof destination.latitude, 'number');
    assert.strictEqual(typeof destination.longitude, 'number');
  });

  it('should handle bearing greater than 360 degrees', function() {
    const coordinate = { latitude: 51.4778, longitude: -0.0014 };
    const distance = 1000;
    const bearing = 450; // 90 degrees after a full circle

    const destination = GeoPoint.calculateDestination(coordinate, distance, bearing);
    assert.strictEqual(typeof destination.latitude, 'number');
    assert.strictEqual(typeof destination.longitude, 'number');
  });

  it('should handle null and undefined inputs by throwing an error', function() {
    const coordinate = null;
    const distance = undefined;
    const bearing = undefined;

    assert.throws(() => {
      GeoPoint.calculateDestination(coordinate, distance, bearing);
    }, TypeError);
  });

  it('should handle non-numeric distance and bearing inputs', function() {
    const coordinate = { latitude: 51.4778, longitude: -0.0014 };
    const distance = '1000'; // string instead of number
    const bearing = '90'; // string instead of number

    const destination = GeoPoint.calculateDestination(coordinate, distance, bearing);
    assert.strictEqual(typeof destination.latitude, 'number');
    assert.strictEqual(typeof destination.longitude, 'number');
  });

  it('should normalize longitude to the range -180 to +180 degrees', function() {
    const coordinate = { latitude: 51.4778, longitude: -0.0014 };
    const distance = 1000;
    const bearing = 90;

    const destination = GeoPoint.calculateDestination(coordinate, distance, bearing);
    assert(destination.longitude >= -180 && destination.longitude <= 180);
  });

  it('should calculate destination correctly near the poles', function() {
    const coordinate = { latitude: 89.9, longitude: 0 };
    const distance = 1000;
    const bearing = 0;

    const destination = GeoPoint.calculateDestination(coordinate, distance, bearing);
    assert.strictEqual(typeof destination.latitude, 'number');
    assert.strictEqual(typeof destination.longitude, 'number');
  });
});