const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip.prototype.load', function() {
  it('should throw an error with the correct message when called', function() {
    const zip = new JSZip();
    
    assert.throws(
      () => {
        zip.load();
      },
      {
        name: 'Error',
        message: 'This method has been removed in JSZip 3.0, please check the upgrade guide.'
      }
    );
  });

  it('should throw an error regardless of arguments passed', function() {
    const zip = new JSZip();
    
    assert.throws(
      () => {
        zip.load('some data');
      },
      Error
    );

    assert.throws(
      () => {
        zip.load({ option: 'value' });
      },
      Error
    );

    assert.throws(
      () => {
        zip.load(123);
      },
      Error
    );
  });

  it('should have the load method present on the prototype', function() {
    assert.strictEqual(typeof JSZip.prototype.load, 'function');
  });
});
