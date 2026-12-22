'use strict';

const meta = nodebb.require('./src/meta');
const posts = nodebb.require('./src/posts');
const privileges = nodebb.require('./src/privileges');
const utils = nodebb.require('./src/utils');
const tags = require('./tags');

const privilege = 'plandalf:publish';
async function settings() {
	return tags.settings(await meta.settings.get('plandalf'));
}

exports.init = async ({ router }) => {
	const helpers = nodebb.require('./src/routes/helpers');
	helpers.setupAdminPageRoute(router, '/admin/plugins/plandalf', (req, res) => res.render('admin/plugins/plandalf', { title: 'Plandalf' }));
	nodebb.require('./src/pubsub').on('action:settings.set.plandalf', () => nodebb.require('./src/posts/cache').reset());
};

exports.menu = (header) => {
	header.plugins.push({ route: '/plugins/plandalf', icon: 'fa-shopping-cart', name: 'Plandalf' });
	return header;
};

exports.validate = (data) => {
	if (data.plugin === 'plandalf') {
		data.settings = tags.settings(data.settings);
	}
	return data;
};

exports.config = async (config) => {
	config.plandalf = await settings();
	return config;
};

exports.register = ({ privileges: map }) => {
	map.set(privilege, { label: 'Publish Plandalf Checkouts and Deadline timers in posts' });
};

async function authorize(payload, uid) {
	payload.post.plandalfAllowed = 0;
	if (/^[1-9]\d*$/.test(String(uid)) && await privileges.global.can(privilege, uid)) {
		payload.post.plandalfAllowed = 1;
	}
	return payload;
}

exports.create = async payload => authorize(payload, payload.post.uid);
exports.edit = async payload => authorize(payload, payload.uid);

exports.parse = async (payload) => {
	const { postData: post, type } = payload;
	if (type !== 'default' || !post.pid || !post.content.includes('[plandalf_')) {
		return payload;
	}
	// Summaries can omit custom fields and populate the same cache as the topic.
	const allowed = post.plandalfAllowed ?? await posts.getPostField(post.pid, 'plandalfAllowed');
	if (String(allowed) === '1') {
		post.content = tags.parse(post.content, (await settings()).mode, utils.decodeHTMLEntities);
	}
	return payload;
};

exports.widgets = (list) => {
	list.push({
		widget: 'plandalf',
		name: 'Plandalf Buy button',
		description: 'Open a Checkout from a button in this widget area.',
		content: '<label>Checkout slug<input class="form-control" name="slug"></label> <label>Button text<input class="form-control" name="label" placeholder="Buy now"></label>',
	});
	return list;
};

exports.widget = async (payload) => {
	const { slug, label } = payload.data;
	payload.html = tags.render('checkout', { slug, label }, (await settings()).mode);
	return payload;
};
