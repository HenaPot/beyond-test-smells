const assert = require('assert');
const JSZip = require('jszip');

describe('JSZip.prototype.load', function() {
    it('should throw an error indicating the method was removed', function() {
        const zip = new JSZip();
        
        assert.throws(
            () => zip.load(),
            {
                name: 'Error',
                message: 'This method has been removed in JSZip 3.0, please check the upgrade guide.'
            }
        );
    });

    it('should throw the same error even when called with arguments', function() {
        const zip = new JSZip();
        
        assert.throws(
            () => zip.load('some data', { option: true }),
            {
                name: 'Error',
                message: 'This method has been removed in JSZip 3.0, please check the upgrade guide.'
            }
        );
    });

    it('should throw the error when called with different this context', function() {
        const zip = new JSZip();
        const boundLoad = zip.load.bind({ not: 'a jszip instance' });
        
        assert.throws(
            boundLoad,
            {
                name: 'Error',
                message: 'This method has been removed in JSZip 3.0, please check the upgrade guide.'
            }
        );
    });

    it('should have the error message exactly match the expected text', function() {
        const zip = new JSZip();
        
        try {
            zip.load();
            assert.fail('Should have thrown an error');
        } catch (error) {
            assert.strictEqual(
                error.message,
                'This method has been removed in JSZip 3.0, please check the upgrade guide.'
            );
        }
    });
});
