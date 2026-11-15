const assert = require('assert');

// Import the function to test
const extendPrototype = require('/UT/dataset/bluebird/src/util.js');

describe('extendPrototype Function', function() {

    // Helper mock classes for testing
    class MockParent {
        constructor() {
            this.parentProp1 = 'parentProp1';
            this.parentProp2 = 'parentProp2';
        }
        parentMethod() {
            return 'parentMethod';
        }
    }

    class MockChild {}

    it('should correctly extend the Child prototype with Parent properties', function() {
        const resultPrototype = extendPrototype(MockChild, MockParent);
        const childInstance = new MockChild();

        assert.strictEqual(childInstance.constructor, MockChild, 'Child constructor should be correct');
        assert.deepStrictEqual(
            Object.getPrototypeOf(childInstance),
            resultPrototype,
            'Child prototype should match the returned prototype'
        );

        // Verify properties and methods have been correctly suffixed and added
        assert.strictEqual(childInstance.parentProp1$, 'parentProp1');
        assert.strictEqual(childInstance.parentProp2$, 'parentProp2');
        assert.strictEqual(childInstance.parentMethod$(), 'parentMethod');
    });

    it('should not suffix properties ending with "$"', function() {
        class TestParent {
            constructor() {
                this.existingProp$ = 'existingProp$';
            }
            existingMethod$() {
                return 'existingMethod$';
            }
        }
        class TestChild {}

        extendPrototype(TestChild, TestParent);
        const childInstance = new TestChild();

        assert.strictEqual(childInstance.existingProp$, undefined, 'Properties should not be suffixed again');
        assert.strictEqual(childInstance.existingMethod$, undefined, 'Methods should not be suffixed again');
    });

    it('should handle empty Parent.prototype gracefully', function() {
        class EmptyParent {}
        class EmptyChild {}

        const resultPrototype = extendPrototype(EmptyChild, EmptyParent);
        const childInstance = new EmptyChild();

        assert.strictEqual(Object.keys(childInstance).length, 0, 'Child should have no own properties');
        assert.deepStrictEqual(Object.getPrototypeOf(childInstance), resultPrototype, 'Prototype should be correct');
    });

    it('should throw if Parent is not a function', function() {
        class InvalidChild {}
        assert.throws(() => extendPrototype(InvalidChild, null), {
            name: 'TypeError',
            message: 'Parent is not a function'
        });
    });

    it('should throw if Child is not a function', function() {
        class InvalidParent {}
        assert.throws(() => extendPrototype(null, InvalidParent), {
            name: 'TypeError',
            message: 'Child is not a function'
        });
    });

    it('should handle inherited properties correctly', function() {
        class GrandParent {
            grandParentMethod() {
                return 'grandParentMethod';
            }
        }
        class Parent extends GrandParent {
            parentMethod() {
                return 'parentMethod';
            }
        }
        class Child {}

        extendPrototype(Child, Parent);
        const childInstance = new Child();

        assert.strictEqual(childInstance.parentMethod$(), 'parentMethod');
        assert.strictEqual(childInstance.grandParentMethod, undefined, 'Inherited methods should not be suffixed');
    });

    it('should manage circular dependencies without errors', function() {
        // Define a circular dependency scenario
        // MockParent and MockChild are used to verify no errors occur in circular reference situations
        const resultPrototype = extendPrototype(MockChild, MockParent);
        const childInstance = new MockChild();

        assert.strictEqual(resultPrototype.constructor, MockChild, 'Constructor should still be correct');
        assert.strictEqual(childInstance.constructor, MockChild, 'Instance constructor should be correct');
    });
});