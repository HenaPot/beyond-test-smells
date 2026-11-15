const assert = require('assert');
const { validateLanguageOptions } = require('/UT/dataset/eslint/lib/languages/js/validate-language-options.js');

// Mocks for helper functions
function isNonArrayObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateEcmaVersion(version) {
    if (typeof version !== 'number' || version <= 0) {
        throw new TypeError('Invalid ECMA version.');
    }
}

function validateSourceType(type) {
    const validTypes = ['script', 'module'];
    if (!validTypes.includes(type)) {
        throw new TypeError('Invalid source type.');
    }
}

function validateGlobals(globals) {
    if (!isNonArrayObject(globals)) {
        throw new TypeError('Globals must be an object.');
    }
}

function validateParser(parser) {
    if (typeof parser !== 'string') {
        throw new TypeError('Parser must be a string.');
    }
}

describe('validateLanguageOptions', function () {
    it('should throw a TypeError if input is not an object', function () {
        assert.throws(() => validateLanguageOptions(null), TypeError);
        assert.throws(() => validateLanguageOptions(undefined), TypeError);
        assert.throws(() => validateLanguageOptions("string"), TypeError);
        assert.throws(() => validateLanguageOptions(123), TypeError);
        assert.throws(() => validateLanguageOptions([]), TypeError);
    });

    it('should validate ecmaVersion if present', function () {
        assert.doesNotThrow(() => validateLanguageOptions({ ecmaVersion: 2020 }));
        assert.throws(() => validateLanguageOptions({ ecmaVersion: '2020' }), TypeError);
        assert.throws(() => validateLanguageOptions({ ecmaVersion: -1 }), TypeError);
    });

    it('should validate sourceType if present', function () {
        assert.doesNotThrow(() => validateLanguageOptions({ sourceType: 'module' }));
        assert.doesNotThrow(() => validateLanguageOptions({ sourceType: 'script' }));
        assert.throws(() => validateLanguageOptions({ sourceType: 'invalid' }), TypeError);
    });

    it('should validate globals if present', function () {
        assert.doesNotThrow(() => validateLanguageOptions({ globals: {} }));
        assert.throws(() => validateLanguageOptions({ globals: [] }), TypeError);
        assert.throws(() => validateLanguageOptions({ globals: 'string' }), TypeError);
    });

    it('should validate parser if present', function () {
        assert.doesNotThrow(() => validateLanguageOptions({ parser: 'some-parser' }));
        assert.throws(() => validateLanguageOptions({ parser: 123 }), TypeError);
        assert.throws(() => validateLanguageOptions({ parser: null }), TypeError);
    });

    it('should validate parserOptions if present', function () {
        assert.doesNotThrow(() => validateLanguageOptions({ parserOptions: {} }));
        assert.throws(() => validateLanguageOptions({ parserOptions: [] }), TypeError);
        assert.throws(() => validateLanguageOptions({ parserOptions: 'string' }), TypeError);
    });

    it('should throw an error for unexpected options', function () {
        assert.throws(() => validateLanguageOptions({ unexpectedKey: 'value' }), TypeError);
    });

    it('should not throw for valid languageOptions object', function () {
        const validOptions = {
            ecmaVersion: 2021,
            sourceType: 'module',
            globals: { globalVar: true },
            parser: 'my-parser',
            parserOptions: {}
        };
        assert.doesNotThrow(() => validateLanguageOptions(validOptions));
    });
});