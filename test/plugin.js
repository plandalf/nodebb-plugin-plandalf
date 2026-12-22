'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const tags = require('../tags');
const raw = '<p dir="auto">[plandalf_checkout slug=“course” label=‘Join us’ frame="bottom" size="large" timer="sale" class="extra"]</p>';
const modules = {
	'./src/meta': { settings: { get: async () => ({ mode: 'test' }) } },
	'./src/privileges': { global: { can: async (key, uid) => key === 'plandalf:publish' && uid === 1 } },
	'./src/posts': { getPostField: async pid => pid === 42 ? '1' : '0' },
	'./src/utils': { decodeHTMLEntities: text => text },
};
global.nodebb = { require: key => modules[key] };
const plugin = require('../library');

test('host, defaults and checkbox', () => {
	assert.deepEqual(tags.settings({}), { host: 'admin.plandalf.dev', mode: 'live', slug: '', label: 'Buy now', sitewide: 'off' });
	assert.equal(tags.settings({ host: 'Shop.plandalf.dev', sitewide: 'on' }).host, 'shop.plandalf.dev');
	for (const host of ['plandalf.dev', 'evilplandalf.dev', 'a.plandalf.dev.example', 'a.plandalf.dev:80', '-a.plandalf.dev', 'a.plandalf.dev/', 'https://shop.plandalf.dev', 'a@shop.plandalf.dev']) {
		assert.throws(() => plugin.validate({ plugin: 'plandalf', settings: { host } }));
	}
});

test('author and editor determine publication, including partial reads', async () => {
	const post = { uid: 2, pid: 5, plandalfAllowed: 1 };
	const read = async (row, uid) => (await plugin.parse({ postData: { ...row, content: raw }, type: 'default', uid })).postData.content;
	await plugin.create({ post });
	assert.equal(await read(post, 1), raw);
	await plugin.edit({ post, uid: 1 });
	assert.equal(await read(post, 0), '<button type="button" class="btn btn-primary extra" data-plandalf-present="course" data-plandalf-mode="test" data-plandalf-frame="bottom" data-plandalf-size="large" data-plandalf-apply-promo="sale">Join us</button>');
	await plugin.edit({ post, uid: 2 });
	assert.equal(await read(post, 1), raw);
	assert.match(await read({ pid: 42 }, 0), /<button/);
	assert.equal(await read({ pid: 5 }, 1), raw);
	assert.equal(await read({ plandalfAllowed: 1 }, 1), raw);
});

test('other elements, defaults, escaping and malformed input', async () => {
	const parse = text => tags.parse(text, 'live', value => value);
	assert.equal(parse('<p>[plandalf_embed slug="x" mode="test"]</p>'), '<div data-plandalf-mount="x" data-plandalf-mode="test"></div>');
	assert.equal(parse('<p>[plandalf_timer slug="t" frame="modal"]</p>'), '<div data-plandalf-promo="t" data-plandalf-frame="inline"></div>');
	for (const html of ['<code>[plandalf_embed slug="x"]</code>', '<p>[plandalf_checkout slug=x]</p>', '<p>[plandalf_timer slug=""]</p>']) {
		assert.equal(parse(html), html);
	}
	const { html } = await plugin.widget({ data: { slug: 'a" onclick="bad', label: '<img>&' } });
	assert.match(html, /a&quot; onclick=&quot;bad/);
	assert.match(html, /&lt;img&gt;&amp;/);
	assert.doesNotMatch(html, /data-plandalf-size|data-plandalf-apply-promo/);
});
