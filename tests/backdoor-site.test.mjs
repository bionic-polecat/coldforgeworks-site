import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import { publicationFor, websiteBrand, backdoorWebsiteLink } from '../src/data/site-brand.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('default company publication and established app policy URLs remain intact', () => {
    for (const value of [undefined, '', 'company']) {
        const site = publicationFor(value);
        assert.equal(websiteBrand(value), 'company');
        assert.equal(site.standalone, false);
        assert.equal(site.urls.overview, 'https://coldforgeworks.com/backdoor-map');
        assert.equal(site.urls.privacy, 'https://coldforgeworks.com/backdoor-map/privacy');
    }
});

test('standalone build uses only the owned domain and preserves route compatibility', () => {
    const site = publicationFor('backdoor-map');
    assert.equal(site.standalone, true);
    assert.equal(site.homePath, '/');
    assert.equal(site.urls.overview, 'https://backdoormap.com/');
    for (const [key, value] of Object.entries(site.urls)) {
        const url = new URL(value);
        assert.equal(url.origin, 'https://backdoormap.com');
        if (key !== 'overview') assert.ok(existsSync(new URL(`../src/pages${url.pathname}.astro`, import.meta.url)), value);
    }
    for (const value of ['https://evil.example', 'backdoormap', 'BACKDOOR-MAP', null, true]) {
        assert.throws(() => publicationFor(value), /PUBLIC_SITE_BRAND/);
    }
});

test('the product home links to both U.S. stores and describes availability and backup limits', () => {
    const home = read('src/components/BackDoorHome.astro');
    const stores = read('src/data/backdoor-map.ts');
    assert.match(home, /Available for iPhone and Android in the U.S./);
    assert.match(home, /\$4\.99/);
    assert.match(home, /U.S. one-time price/);
    assert.equal((home.match(/href=\{googlePlayUrl\}/g) || []).length, 2);
    assert.equal((home.match(/href=\{appStoreUrl\}>Download on the App Store/g) || []).length, 2);
    assert.match(stores, /https:\/\/play\.google\.com\/store\/apps\/details\?id=com\.coldforgeworks\.backdoormap/);
    assert.match(stores, /https:\/\/apps\.apple\.com\/us\/app\/backdoor-map\/id6783116672/);
    assert.match(home, /Offline map tiles are not guaranteed/);
    assert.match(home, /Actual Android development previews with test content/);
    assert.doesNotMatch(home, /awaiting App Store review|apps\.apple\.com|play\.google\.com|<form|<script|download now/i);
    for (const [, asset] of home.matchAll(/src="(\/backdoor-map\/[^\"]+)"/g)) {
        assert.ok(existsSync(new URL(`../public${asset}`, import.meta.url)), asset);
    }
});

test('all home links target local routes, actual assets or declared section anchors', () => {
    const home = read('src/components/BackDoorHome.astro');
    for (const [, link] of home.matchAll(/href="([^\"]+)"/g)) {
        if (link.startsWith('#')) assert.ok(home.includes(`id="${link.slice(1)}"`), link);
        else assert.ok(existsSync(new URL(`../public${link}`, import.meta.url)) || existsSync(new URL(`../src/pages${link}.astro`, import.meta.url)), link);
    }
});

test('company product link stays on the working overview until dedicated publication is verified', () => {
    for (const value of [undefined, '', 'false']) {
        assert.deepEqual(backdoorWebsiteLink(value), { href: '/backdoor-map', live: false });
    }
    assert.deepEqual(backdoorWebsiteLink('true'), { href: 'https://backdoormap.com/', live: true });
    for (const value of ['TRUE', 'yes', 'https://other.example', null, true]) assert.throws(() => backdoorWebsiteLink(value));
});

test('company copy links both live stores and states the U.S. price', () => {
    const pages = JSON.parse(read('src/data/studio.json'));
    const app = pages['freight-entrances'].html;
    assert.match(app, /US \$4\.99/);
    assert.match(app, /private notes/);
    assert.match(app, /Previously saved/);
    assert.match(app, /https:\/\/backdoormap\.com\//);
    assert.match(app, /apps\.apple\.com\/us\/app\/backdoor-map\/id6783116672/);
    assert.match(app, /play\.google\.com\/store\/apps\/details\?id=com\.coldforgeworks\.backdoormap/);
    assert.match(pages.gaming.html, /href="https:\/\/reviveme\.gg\/"/);
    for (const page of Object.values(pages)) {
        assert.doesNotMatch(page.html, /awaiting App Store review|<form|<script|\bdrivers?\b|(?<!Need for Speed )Underground 2/i);
        for (const [, link] of page.html.matchAll(/href="(#[^"]+)"/g)) assert.ok(page.html.includes('id="'+link.slice(1)+'"'));
    }
});
