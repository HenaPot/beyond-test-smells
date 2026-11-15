// Import necessary modules
const assert = require('assert');
const { describe, it } = require('mocha');
const GeoPoint = require('/UT/dataset/node-geo-point/src/geo-point.ts');

// Mock function to replace actual fromLngLatArray in tests
GeoPoint.fromLngLatArray = function(coordinates) {
  return { lng: coordinates[0], lat: coordinates[1] };
};

describe('GeoPoint.fromGeoJSON', () => {
  it('should throw TypeError if point is not an object', () => {
    assert.throws(() => GeoPoint.fromGeoJSON(null), {
      name: 'TypeError',
      message: 'GeoPoint: Argument must be an object'
    });

    assert.throws(() => GeoPoint.fromGeoJSON(undefined), {
      name: 'TypeError',
      message: 'GeoPoint: Argument must be an object'
    });

    assert.throws(() => GeoPoint.fromGeoJSON('string'), {
      name: 'TypeError',
      message: 'GeoPoint: Argument must be an object'
    });

    assert.throws(() => GeoPoint.fromGeoJSON(123), {
      name: 'TypeError',
      message: 'GeoPoint: Argument must be an object'
    });
  });

  it('should throw TypeError if point does not have required properties', () => {
    assert.throws(() => GeoPoint.fromGeoJSON({}), {
      name: 'TypeError',
      message: 'Object must have type and coordinates'
    });

    assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Point' }), {
      name: 'TypeError',
      message: 'Object must have type and coordinates'
    });

    assert.throws(() => GeoPoint.fromGeoJSON({ coordinates: [0, 0] }), {
      name: 'TypeError',
      message: 'Object must have type and coordinates'
    });
  });

  it('should throw TypeError if point type is not "Point"', () => {
    assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Line', coordinates: [0, 0] }), {
      name: 'TypeError',
      message: 'The value of type should be \'Point\''
    });
  });

  it('should throw TypeError if coordinates is not an array of length 2', () => {
    assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Point', coordinates: 'not an array' }), {
      name: 'TypeError',
      message: 'coordinates must be an array and contain 2 elements'
    });

    assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Point', coordinates: [0] }), {
      name: 'TypeError',
      message: 'coordinates must be an array and contain 2 elements'
    });

    assert.throws(() => GeoPoint.fromGeoJSON({ type: 'Point', coordinates: [0, 0, 0] }), {
      name: 'TypeError',
      message: 'coordinates must be an array and contain 2 elements'
    });
  });

  it('should return a GeoPoint object for valid input', () => {
    const point = { type: 'Point', coordinates: [100.0, 0.0] };
    const result = GeoPoint.fromGeoJSON(point);

    assert.deepStrictEqual(result, { lng: 100.0, lat: 0.0 });
  });
});