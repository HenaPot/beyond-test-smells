const assert = require('assert');
const path = require('path');

// Import the module using an absolute path
const utils = require(path.resolve('/UT/dataset/jszip/lib/utils.js'));

describe('utils.inherits', () => {
    // A sample constructor function for testing
    function SuperClass() {}
    SuperClass.prototype.superMethod = function() {
        return 'super';
    };

    it('should make ctor inherit from superCtor', () => {
        function SubClass() {}
        utils.inherits(SubClass, SuperClass);

        const instance = new SubClass();

        // Test inheritance
        assert.strictEqual(typeof instance.superMethod, 'function');
        assert.strictEqual(instance.superMethod(), 'super');
    });

    it('should not have own properties on SubClass.prototype that are not present on SuperClass.prototype', () => {
        function SubClass() {}
        utils.inherits(SubClass, SuperClass);

        const subInstance = new SubClass();
        const superInstance = new SuperClass();

        // Check inherited properties
        assert.strictEqual(subInstance.superMethod(), superInstance.superMethod());

        // Verify no additional properties on SubClass.prototype
        assert.deepStrictEqual(
            Object.getOwnPropertyNames(SubClass.prototype),
            Object.getOwnPropertyNames(SuperClass.prototype)
        );
    });

    it('should allow further extension of SubClass prototype without affecting SuperClass', () => {
        function SubClass() {}
        utils.inherits(SubClass, SuperClass);

        SubClass.prototype.subMethod = function() {
            return 'sub';
        };

        const subInstance = new SubClass();
        const superInstance = new SuperClass();

        // Test that SubClass has additional method
        assert.strictEqual(typeof subInstance.subMethod, 'function');
        assert.strictEqual(subInstance.subMethod(), 'sub');

        // Test that SuperClass is unaffected
        assert.strictEqual(typeof superInstance.subMethod, 'undefined');
    });

    it('should handle the case where superCtor.prototype is null', () => {
        function SuperWithNullPrototype() {}
        SuperWithNullPrototype.prototype = null;

        function SubClass() {}
        utils.inherits(SubClass, SuperWithNullPrototype);

        const subInstance = new SubClass();

        // Ensure that the prototype chain is correctly set up even if the super's prototype is null
        assert.strictEqual(Object.getPrototypeOf(subInstance), new Object());
    });

    it('should handle the case where superCtor.prototype is undefined', () => {
        function SuperWithUndefinedPrototype() {}
        SuperWithUndefinedPrototype.prototype = undefined;

        function SubClass() {}
        utils.inherits(SubClass, SuperWithUndefinedPrototype);

        const subInstance = new SubClass();

        // Ensure that the prototype chain is correctly set up even if the super's prototype is undefined
        assert.strictEqual(Object.getPrototypeOf(subInstance), new Object());
    });

    it('should throw an error when ctor is not a function', () => {
        assert.throws(
            () => {
                utils.inherits({}, SuperClass);
            },
            {
                name: 'TypeError',
                message: 'ctor is not a constructor function'
            }
        );
    });

    it('should throw an error when superCtor is not a function', () => {
        function SubClass() {}
        assert.throws(
            () => {
                utils.inherits(SubClass, {});
            },
            {
                name: 'TypeError',
                message: 'superCtor is not a constructor function'
            }
        );
    });
});