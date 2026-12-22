'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../client'), 'utf8');

function start(options = {}) {
	const scripts = [];
	let change;
	let found = false;
	const panel = {
		querySelector: () => null,
		prepend: (button) => { panel.button = button; found = true; },
	};
	const document = {
		head: { append: script => scripts.push(script) },
		querySelector: selector => selector === '#panel' ? panel : found,
		createElement: () => ({ dataset: {} }),
		scripts,
	};
	class MutationObserver {
		constructor(callback) { change = callback; }
		observe() {}
		disconnect() { change = () => {}; }
	}
	vm.runInNewContext(source, { document, MutationObserver, config: { plandalf: { host: 'shop.plandalf.dev', ...options } } });
	return { scripts, panel, insert: () => { found = true; change(); } };
}

test('late elements load once, plain pages stay idle', () => {
	const page = start();
	assert.equal(page.scripts.length, 0);
	page.insert();
	page.insert();
	assert.equal(page.scripts.length, 1);
	assert.equal(page.scripts[0].async, true);
	assert.equal(page.scripts[0].src, 'https://shop.plandalf.dev/js/plandalf-sdk.js');
});

test('header uses text and sitewide works independently', () => {
	const page = start({ slug: 'course', label: '<Buy>' });
	assert.equal(page.panel.button.textContent, '<Buy>');
	assert.equal(page.panel.button.dataset.plandalfPresent, 'course');
	assert.equal(page.scripts.length, 1);
	assert.equal(start({ sitewide: 'on' }).scripts.length, 1);
});
