'use strict';

function clean(value) {
	return typeof value === 'string' ? value.trim() : '';
}

function settings(input) {
	const host = clean(input.host).toLowerCase() || 'admin.plandalf.dev';
	if (host.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+plandalf\.dev$/.test(host)) {
		throw new Error('Enter a host such as admin.plandalf.dev without a protocol, port or path.');
	}
	return {
		host,
		mode: input.mode === 'test' ? 'test' : 'live',
		slug: clean(input.slug),
		label: clean(input.label) || 'Buy now',
		sitewide: ['on', '1', 1, true, 'true'].includes(input.sitewide) ? 'on' : 'off',
	};
}

function escape(value) {
	const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '[': '&#91;', ']': '&#93;' };
	return value.replace(/[&<>"'[\]]/g, char => entities[char]);
}

function render(kind, attrs, mode) {
	const slug = clean(attrs.slug);
	if (!slug) {
		return '';
	}
	const fields = {};
	if (kind === 'timer') {
		fields.promo = slug;
		fields.frame = ['bar', 'banner'].includes(attrs.frame) ? attrs.frame : 'inline';
	} else {
		fields[kind === 'embed' ? 'mount' : 'present'] = slug;
		fields.mode = ['live', 'test'].includes(attrs.mode) ? attrs.mode : mode;
		if (kind === 'checkout') {
			fields.frame = ['slideout', 'bottom', 'fullscreen'].includes(attrs.frame) ? attrs.frame : 'modal';
			fields.size = attrs.size;
			fields['apply-promo'] = attrs.timer;
		}
	}
	const data = Object.entries(fields).filter(([, value]) => value)
		.map(([key, value]) => ' data-plandalf-' + key + '="' + escape(value) + '"').join('');
	if (kind !== 'checkout') {
		return '<div' + data + '></div>';
	}
	const classes = ('btn btn-primary ' + clean(attrs.class)).trim();
	return '<button type="button" class="' + escape(classes) + '"' + data + '>' + escape(clean(attrs.label) || 'Buy now') + '</button>';
}

// Only whole text paragraphs after Markdown and sanitization. Never rewrite HTML attributes or code.
function parse(html, mode, decode) {
	return html.replace(/<p(?: dir="(?:auto|ltr|rtl)")?>\s*\[plandalf_(checkout|embed|timer)([^\]\r\n<>]+)\]\s*<\/p>/g, (original, kind, raw) => {
		const options = decode(raw).trimEnd();
		const pair = /\s+([a-z]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|“([^”]*)”|‘([^’]*)’)/uy;
		const attrs = Object.create(null);
		while (pair.lastIndex < options.length) {
			const match = pair.exec(options);
			if (!match) {
				return original;
			}
			const value = match.slice(2).find(item => item !== undefined).trim();
			if (value) {
				attrs[match[1]] = value;
			}
		}
		return render(kind, attrs, mode) || original;
	});
}

module.exports = { settings, render, parse };
