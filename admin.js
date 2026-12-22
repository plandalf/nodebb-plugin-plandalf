'use strict';

define('admin/plugins/plandalf', ['settings', 'alerts'], function (Settings, alerts) {
	return {
		init: function () {
			const form = $('.plandalf-settings');
			Settings.load('plandalf', form);
			form.on('submit', function (event) {
				event.preventDefault();
				Settings.save('plandalf', form, function (err) {
					if (err) {
						alerts.error(err);
					} else {
						alerts.success('Settings saved.');
					}
				});
			});
		},
	};
});
