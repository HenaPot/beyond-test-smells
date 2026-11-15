const assert = require('assert');
const { parse } = require('/UT/dataset/crawler-url-parser/crawler-url-parser.js');
const gettype = require('/UT/dataset/crawler-url-parser/crawler-url-parser.js');

describe('gettype', function () {

    function createUrlObject(host, domain, subdomain = '', path = '') {
        return { host, domain, subdomain, path };
    }

    it('should return "samelevel" when linkurl and pageurl are at the same level', function () {
        const linkurl = createUrlObject('example.com', 'com', '', '/page1/');
        const pageurl = createUrlObject('example.com', 'com', '', '/page1/');
        assert.strictEqual(gettype(linkurl, pageurl), 'samelevel');
    });

    it('should return "sublevel" when linkurl is a sublevel of pageurl', function () {
        const linkurl = createUrlObject('example.com', 'com', '', '/page1/subpage/');
        const pageurl = createUrlObject('example.com', 'com', '', '/page1/');
        assert.strictEqual(gettype(linkurl, pageurl), 'sublevel');
    });

    it('should return "uplevel" when linkurl is an uplevel of pageurl', function () {
        const linkurl = createUrlObject('example.com', 'com', '', '/page1/');
        const pageurl = createUrlObject('example.com', 'com', '', '/page1/subpage/');
        assert.strictEqual(gettype(linkurl, pageurl), 'uplevel');
    });

    it('should return "internal" when linkurl and pageurl are on the same host but different paths', function () {
        const linkurl = createUrlObject('example.com', 'com', '', '/page2/');
        const pageurl = createUrlObject('example.com', 'com', '', '/page1/');
        assert.strictEqual(gettype(linkurl, pageurl), 'internal');
    });

    it('should return "updomain" when pageurl has a longer subdomain than linkurl', function () {
        const linkurl = createUrlObject('example.com', 'com', '', '');
        const pageurl = createUrlObject('sub.example.com', 'com', 'sub', '');
        assert.strictEqual(gettype(linkurl, pageurl), 'updomain');
    });

    it('should return "subdomain" when linkurl has a longer or equal subdomain than pageurl', function () {
        const linkurl = createUrlObject('sub.example.com', 'com', 'sub', '');
        const pageurl = createUrlObject('example.com', 'com', '', '');
        assert.strictEqual(gettype(linkurl, pageurl), 'subdomain');
    });

    it('should return "external" when linkurl and pageurl have different domains', function () {
        const linkurl = createUrlObject('example.com', 'com', '', '/');
        const pageurl = createUrlObject('different.com', 'com', '', '/');
        assert.strictEqual(gettype(linkurl, pageurl), 'external');
    });

    it('should handle linkurl and pageurl being strings by parsing them', function () {
        const linkurl = 'http://example.com/page/';
        const pageurl = 'http://example.com/page/';
        assert.strictEqual(gettype(linkurl, pageurl), 'samelevel');
    });

    it('should handle empty paths correctly', function () {
        const linkurl = createUrlObject('example.com', 'com', '', '');
        const pageurl = createUrlObject('example.com', 'com', '', '');
        assert.strictEqual(gettype(linkurl, pageurl), 'samelevel');
    });

    it('should handle when either or both URLs are missing path and host', function () {
        const linkurl = createUrlObject('', '', '', '');
        const pageurl = createUrlObject('', '', '', '');
        assert.strictEqual(gettype(linkurl, pageurl), 'external');
    });
    
    it('should handle invalid input types gracefully', function () {
        assert.throws(() => gettype(null, null), TypeError);
        assert.throws(() => gettype(undefined, undefined), TypeError);
        assert.throws(() => gettype(NaN, NaN), TypeError);
    });
});