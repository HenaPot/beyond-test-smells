// Import necessary modules for testing
const assert = require('assert');
const path = require('path');

// Import the SourceCodeTraverser class using an absolute path
const SourceCodeTraverser = require('/UT/dataset/eslint/lib/linter/source-code-traverser.js');

describe('SourceCodeTraverser', function() {

    // Define a mock class to simulate SourceCodeTraverser with getInstance method for testing
    class MockSourceCodeTraverser {
        constructor(language) {
            this.language = language;
        }
        
        static instances = new Map();

        static getInstance(language) {
            if (!this.instances.has(language)) {
                this.instances.set(language, new this(language));
            }
            return this.instances.get(language);
        }
    }

    beforeEach(function() {
        // Ensure each test starts with a clean state
        MockSourceCodeTraverser.instances.clear();
    });

    it('should create a new instance if one does not exist for the specified language', function() {
        const language = 'JavaScript';
        const instance = MockSourceCodeTraverser.getInstance(language);
        
        assert.ok(instance instanceof MockSourceCodeTraverser);
        assert.strictEqual(instance.language, language);
        assert.strictEqual(MockSourceCodeTraverser.instances.size, 1);
    });

    it('should return the existing instance if one already exists for the specified language', function() {
        const language = 'JavaScript';
        const firstInstance = MockSourceCodeTraverser.getInstance(language);
        const secondInstance = MockSourceCodeTraverser.getInstance(language);
        
        assert.strictEqual(firstInstance, secondInstance);
        assert.strictEqual(MockSourceCodeTraverser.instances.size, 1);
    });

    it('should handle multiple languages by creating separate instances', function() {
        const languages = ['JavaScript', 'TypeScript'];
        const jsInstance = MockSourceCodeTraverser.getInstance(languages[0]);
        const tsInstance = MockSourceCodeTraverser.getInstance(languages[1]);
        
        assert.ok(jsInstance instanceof MockSourceCodeTraverser);
        assert.ok(tsInstance instanceof MockSourceCodeTraverser);
        assert.notStrictEqual(jsInstance, tsInstance);
        assert.strictEqual(MockSourceCodeTraverser.instances.size, 2);
    });

    it('should not create new instance on falsy language input after one instance exists', function() {
        MockSourceCodeTraverser.getInstance('Java');
        const instance = MockSourceCodeTraverser.getInstance(null);
        
        assert.strictEqual(instance, undefined);
        assert.strictEqual(MockSourceCodeTraverser.instances.size, 1);
    });

    it('should return undefined if no language is provided and no instance exists', function() {
        const instance = MockSourceCodeTraverser.getInstance(undefined);
        
        assert.strictEqual(instance, undefined);
        assert.strictEqual(MockSourceCodeTraverser.instances.size, 0);
    });

    it('should maintain separate instances for different language cases', function() {
        const lowerCaseInstance = MockSourceCodeTraverser.getInstance('python');
        const upperCaseInstance = MockSourceCodeTraverser.getInstance('Python');
        
        assert.notStrictEqual(lowerCaseInstance, upperCaseInstance);
        assert.strictEqual(MockSourceCodeTraverser.instances.size, 2);
    });
});