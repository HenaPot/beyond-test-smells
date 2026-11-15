// Import necessary modules using CJS style
const assert = require('assert');
const { parseStringLiteral } = require('/UT/dataset/eslint/lib/rules/utils/char-source');
const sinon = require('sinon');

// Mock dependencies
class TextReader {
    constructor(source) {
        this.source = source;
        this.pos = 0;
    }

    read() {
        return this.source[this.pos];
    }

    advance(n) {
        this.pos += n;
    }
}

class CodeUnit {
    constructor(pos, char) {
        this.pos = pos;
        this.char = char;
    }
}

function mapEscapeSequenceOrLineContinuation(reader) {
    const char = reader.read();
    reader.advance(1);
    switch (char) {
        case 'n': return ['\n'];
        case 't': return ['\t'];
        case '\\': return ['\\'];
        default: return [char];
    }
}

describe('parseStringLiteral', function() {
    let originalTextReader, originalCodeUnit, originalMapEscapeSequenceOrLineContinuation;

    beforeEach(function() {
        // Backup original dependencies
        originalTextReader = global.TextReader;
        originalCodeUnit = global.CodeUnit;
        originalMapEscapeSequenceOrLineContinuation = global.mapEscapeSequenceOrLineContinuation;
        // Replace them with mocks
        global.TextReader = TextReader;
        global.CodeUnit = CodeUnit;
        global.mapEscapeSequenceOrLineContinuation = mapEscapeSequenceOrLineContinuation;
    });

    afterEach(function() {
        // Restore original dependencies
        global.TextReader = originalTextReader;
        global.CodeUnit = originalCodeUnit;
        global.mapEscapeSequenceOrLineContinuation = originalMapEscapeSequenceOrLineContinuation;
    });

    it('should parse a simple string literal', function() {
        const result = parseStringLiteral('"abc"');
        assert.deepStrictEqual(result, [
            new CodeUnit(1, 'a'),
            new CodeUnit(2, 'b'),
            new CodeUnit(3, 'c')
        ]);
    });

    it('should handle empty string', function() {
        const result = parseStringLiteral('""');
        assert.deepStrictEqual(result, []);
    });

    it('should parse string with escape sequences', function() {
        const result = parseStringLiteral('"a\\nb"');
        assert.deepStrictEqual(result, [
            new CodeUnit(1, 'a'),
            new CodeUnit(3, '\n'),
            new CodeUnit(4, 'b')
        ]);
    });

    it('should handle string with line continuation', function() {
        const result = parseStringLiteral('"a\\\nb"');
        assert.deepStrictEqual(result, [
            new CodeUnit(1, 'a'),
            new CodeUnit(4, 'b')
        ]);
    });

    it('should handle string with escaped quote', function() {
        const result = parseStringLiteral('"a\\"b"');
        assert.deepStrictEqual(result, [
            new CodeUnit(1, 'a'),
            new CodeUnit(3, '"'),
            new CodeUnit(4, 'b')
        ]);
    });

    it('should throw if input is not a string', function() {
        assert.throws(() => parseStringLiteral(null), TypeError);
        assert.throws(() => parseStringLiteral(undefined), TypeError);
        assert.throws(() => parseStringLiteral(123), TypeError);
    });

    it('should handle input with incorrect escape sequence', function() {
        const result = parseStringLiteral('"a\\qb"');
        assert.deepStrictEqual(result, [
            new CodeUnit(1, 'a'),
            new CodeUnit(2, '\\'),
            new CodeUnit(3, 'q'),
            new CodeUnit(4, 'b')
        ]);
    });

    it('should handle very large strings without running out of memory', function() {
        const largeString = '"' + 'a'.repeat(10000) + '"';
        const result = parseStringLiteral(largeString);
        assert.strictEqual(result.length, 10000);
    });

    it('should handle strings with path traversal sequences', function() {
        const result = parseStringLiteral('"..\\a"');
        assert.deepStrictEqual(result, [
            new CodeUnit(1, '.'),
            new CodeUnit(2, '.'),
            new CodeUnit(3, '\\'),
            new CodeUnit(4, 'a')
        ]);
    });

    it('should handle nested escape sequences', function() {
        const result = parseStringLiteral('"a\\\\nb"');
        assert.deepStrictEqual(result, [
            new CodeUnit(1, 'a'),
            new CodeUnit(2, '\\'),
            new CodeUnit(3, 'n'),
            new CodeUnit(4, 'b')
        ]);
    });
});