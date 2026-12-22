'use strict';

(function () {
	const options = config.plandalf;
	if (!options) {
		return;
	}
	if (options.slug) {
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'btn btn-primary align-self-center';
		button.dataset.plandalfPresent = options.slug;
		button.dataset.plandalfMode = options.mode;
		button.dataset.plandalfFrame = 'modal';
		button.textContent = options.label;
		const panel = document.querySelector('#panel') || document.body;
		// Harmony puts the forum name in this row. Other themes get the button above the page.
		const brand = panel.querySelector('.brand-container [component="brand/wrapper"]');
		if (brand) {
			button.classList.add('ms-auto', 'text-nowrap');
			brand.after(button);
		} else {
			panel.prepend(button);
		}
	}

	// Wait for the first element, including late posts. The SDK observes subsequent additions.
	const observer = new MutationObserver(load);
	function load() {
		if (options.sitewide !== 'on' && !document.querySelector('[data-plandalf-present],[data-plandalf-mount],[data-plandalf-promo]')) {
			return;
		}
		observer.disconnect();
		const src = 'https://' + options.host + '/js/plandalf-sdk.js';
		if (![...document.scripts].some(script => script.src === src)) {
			const script = document.createElement('script');
			script.src = src;
			script.async = true;
			document.head.append(script);
		}
	}
	observer.observe(document.body, { childList: true, subtree: true });
	load();
}());
