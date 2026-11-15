// Import the necessary modules for testing
const assert = require('assert');
const path = require('path');
const GeoPoint = require('/UT/dataset/node-geo-point/src/geo-point.ts').default;

// Define the test suite for the GeoPoint class
describe('GeoPoint.fromLngLatArray', function() {
  // Test for successful creation of a GeoPoint from valid input
  it('should create a GeoPoint from a valid [longitude, latitude] array', function() {
    const array = [123.456, 78.910];
    const geoPoint = GeoPoint.fromLngLatArray(array);
    assert.strictEqual(geoPoint.latitude, 78.910);
    assert.strictEqual(geoPoint.longitude, 123.456);
  });

  // Test for handling of null input
  it('should throw TypeError if input is null', function() {
    assert.throws(() => {
      GeoPoint.fromLngLatArray(null);
    }, {
      name: 'TypeError',
      message: 'Cannot read properties of null (reading \'0\')'
    });
  });

  // Test for handling of undefined input
  it('should throw TypeError if input is undefined', function() {
    assert.throws(() => {
      GeoPoint.fromLngLatArray(undefined);
    }, {
      name: 'TypeError',
      message: 'Cannot read properties of undefined (reading \'0\')'
    });
  });

  // Test for handling of non-array input
  it('should throw TypeError if input is not an array', function() {
    assert.throws(() => {
      GeoPoint.fromLngLatArray('not an array');
    }, {
      name: 'TypeError',
      message: 'Cannot read properties of string (reading \'0\')'
    });
  });

  // Test for handling of an empty array
  it('should throw TypeError if input array is empty', function() {
    assert.throws(() => {
      GeoPoint.fromLngLatArray([]);
    }, {
      name: 'TypeError',
      message: 'Cannot read properties of undefined (reading \'1\')'
    });
  });

  // Test for handling of an array with a single element
  it('should throw TypeError if input array has one element', function() {
    assert.throws(() => {
      GeoPoint.fromLngLatArray([123.456]);
    }, {
      name: 'TypeError',
      message: 'Cannot read properties of undefined (reading \'1\')'
    });
  });

  // Test for handling of non-numeric values in the array
  it('should throw TypeError if input array has non-numeric values', function() {
    assert.throws(() => {
      GeoPoint.fromLngLatArray(['longitude', 'latitude']);
    }, {
      name: 'TypeError',
      message: 'latitude and longitude must be numbers'
    });
  });

  // Test for handling of negative numbers
  it('should correctly handle negative longitude and latitude values', function() {
    const array = [-123.456, -78.910];
    const geoPoint = GeoPoint.fromLngLatArray(array);
    assert.strictEqual(geoPoint.latitude, -78.910);
    assert.strictEqual(geoPoint.longitude, -123.456);
  });

  // Test for handling of zero values
  it('should correctly handle zero latitude and longitude', function() {
    const array = [0, 0];
    const geoPoint = GeoPoint.fromLngLatArray(array);
    assert.strictEqual(geoPoint.latitude, 0);
    assert.strictEqual(geoPoint.longitude, 0);
  });

  // Test for handling of large numbers
  it('should correctly handle very large longitude and latitude values', function() {
    const array = [1e10, -1e10];
    const geoPoint = GeoPoint.fromLngLatArray(array);
    assert.strictEqual(geoPoint.latitude, -1e10);
    assert.strictEqual(geoPoint.longitude, 1e10);
  });

  // Test for handling of Infinity and NaN
  it('should handle Infinity and NaN values appropriately', function() {
    assert.throws(() => {
      GeoPoint.fromLngLatArray([Infinity, NaN]);
    }, {
      name: 'TypeError',
      message: 'latitude and longitude must be finite numbers'
    });
  });
});