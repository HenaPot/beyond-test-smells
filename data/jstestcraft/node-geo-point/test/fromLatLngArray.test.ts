// Import the necessary modules
const assert = require('assert');
const path = require('path');

// Absolute path to the class file
const GeoPoint = require('/UT/dataset/node-geo-point/src/geo-point');

// Describe block for GeoPoint.fromLatLngArray method
describe('GeoPoint.fromLatLngArray', function() {
  
  it('should create a GeoPoint instance from valid latitude and longitude array', function() {
    const array = [34.0522, -118.2437];
    const point = GeoPoint.fromLatLngArray(array);
    assert.strictEqual(point.latitude, 34.0522);
    assert.strictEqual(point.longitude, -118.2437);
  });

  it('should throw an error if input is not an array', function() {
    assert.throws(() => {
      GeoPoint.fromLatLngArray('not-an-array');
    }, {
      name: 'TypeError',
      message: /array must be of type/
    });
  });

  it('should throw an error if array length is not 2', function() {
    assert.throws(() => {
      GeoPoint.fromLatLngArray([34.0522]);
    }, {
      name: 'RangeError',
      message: /array must contain exactly two elements/
    });
  });

  it('should throw an error if latitude or longitude are not numbers', function() {
    assert.throws(() => {
      GeoPoint.fromLatLngArray(['34.0522', -118.2437]);
    }, {
      name: 'TypeError',
      message: /latitude and longitude must be numbers/
    });
  });

  it('should handle edge case values for latitude and longitude', function() {
    const maxPoint = GeoPoint.fromLatLngArray([90, 180]);
    assert.strictEqual(maxPoint.latitude, 90);
    assert.strictEqual(maxPoint.longitude, 180);
    
    const minPoint = GeoPoint.fromLatLngArray([-90, -180]);
    assert.strictEqual(minPoint.latitude, -90);
    assert.strictEqual(minPoint.longitude, -180);
  });

  it('should throw an error if latitude is out of bounds', function() {
    assert.throws(() => {
      GeoPoint.fromLatLngArray([91, 0]);
    }, {
      name: 'RangeError',
      message: /latitude must be between -90 and 90/
    });
    
    assert.throws(() => {
      GeoPoint.fromLatLngArray([-91, 0]);
    }, {
      name: 'RangeError',
      message: /latitude must be between -90 and 90/
    });
  });

  it('should throw an error if longitude is out of bounds', function() {
    assert.throws(() => {
      GeoPoint.fromLatLngArray([0, 181]);
    }, {
      name: 'RangeError',
      message: /longitude must be between -180 and 180/
    });
    
    assert.throws(() => {
      GeoPoint.fromLatLngArray([0, -181]);
    }, {
      name: 'RangeError',
      message: /longitude must be between -180 and 180/
    });
  });

  it('should handle NaN values for latitude and longitude', function() {
    assert.throws(() => {
      GeoPoint.fromLatLngArray([NaN, 0]);
    }, {
      name: 'TypeError',
      message: /latitude and longitude must be valid numbers/
    });
    
    assert.throws(() => {
      GeoPoint.fromLatLngArray([0, NaN]);
    }, {
      name: 'TypeError',
      message: /latitude and longitude must be valid numbers/
    });
  });

  it('should handle Infinity values for latitude and longitude', function() {
    assert.throws(() => {
      GeoPoint.fromLatLngArray([Infinity, 0]);
    }, {
      name: 'RangeError',
      message: /latitude must be between -90 and 90/
    });
    
    assert.throws(() => {
      GeoPoint.fromLatLngArray([0, Infinity]);
    }, {
      name: 'RangeError',
      message: /longitude must be between -180 and 180/
    });
  });

});