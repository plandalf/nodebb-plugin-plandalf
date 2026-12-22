# Plandalf for NodeBB

Use a Buy button, an inline Checkout or a Deadline timer in a forum post. Sellers need a Plandalf account. Checkouts are **Free for your first $2k in sales**.

## Install

For NodeBB 4.17.1 and later 4.x releases with the default Markdown parser. Download `nodebb-plugin-plandalf-1.0.0.tgz` from the [latest release](https://github.com/plandalf/nodebb-plugin-plandalf/releases/latest). Put the file in your forum directory and run these commands there.

```sh
npm install ./nodebb-plugin-plandalf-1.0.0.tgz
./nodebb activate nodebb-plugin-plandalf
./nodebb build
./nodebb restart
```

In the admin control panel, open **Plugins → Plandalf**. Enter a host such as `admin.plandalf.dev` or your shop subdomain under `plandalf.dev`, without a protocol, port or path. **Deadline timers need your shop’s own host.** Choose **Test** before trying a Checkout. The default is **Live**.

For a forum-wide Buy button, enter the header Checkout slug and button text. Leave the slug blank to hide it. Save settings and reload the forum. For a button in a widget area instead, choose **Plandalf Buy button** in the widget editor and enter the Checkout slug and button text.

The setup guide with screenshots is at [plandalf.com/docs/websites/nodebb](https://plandalf.com/docs/websites/nodebb).

## Write a post

Put each tag in a separate paragraph with blank lines between paragraphs. Straight and curly quotes work. Replace the example slugs with your own. Check the saved topic while signed out.

**Buy button** opens a Checkout when clicked.

    [plandalf_checkout slug="course" label="Join the course"]

The default label is “Buy now”. Set `frame` to `modal` (default), `slideout`, `bottom` or `fullscreen`. Use `size` for a Checkout size, `class` for extra CSS classes and `timer="sale"` to apply a Deadline timer.

**Inline Checkout** displays a Checkout in the post.

    [plandalf_embed slug=“course”]

Both Checkout tags accept `mode="test"` or `mode="live"`. Otherwise they use the current forum default, including on older posts.

**Deadline timer** displays a countdown.

    [plandalf_timer slug="sale" frame="inline"]

Choose `inline` (default), `bar` or `banner`.

## Who can publish

Only administrators can publish tags by default. Give the global privilege **Publish Plandalf Checkouts and Deadline timers in posts** only to trusted people or groups. Keep raw HTML disabled for untrusted authors.

NodeBB checks the person creating or editing a post. An editor with permission can activate tags in a member’s post, so review every slug before saving. An edit by someone without permission leaves tags as text for everyone. Changing group privileges alone does not update saved posts. Edit the post to apply the new decision.

## Visitor requests

The visitor’s browser loads `https://<host>/js/plandalf-sdk.js` asynchronously once when the first element appears, including a header or widget button. **Load on every page** starts off. Turning it on also requests the SDK on plain pages. It stays loaded during in-app navigation and watches for new elements. The SDK runs in the page and can contact Plandalf and payment services. The plugin makes no server requests to Plandalf and needs no API key. For a restrictive content security policy, see [Plandalf’s policy list](https://plandalf.com/docs/help/troubleshooting#csp).

## Test before you sell

Test needs your site's address in Plandalf under **Settings → Advanced → Test domains**, and a Stripe test account. Without both, buyers get a live checkout even when the mode is Test. Look for the yellow **Test mode** strip before you pay with a test card. See [Test mode](https://plandalf.com/docs/get-started/test-mode).

## Remove

Remove the widget and edit out tags first to avoid visible tag text. Run these commands in the forum directory.

```sh
./nodebb reset -p nodebb-plugin-plandalf
npm uninstall nodebb-plugin-plandalf
./nodebb build
./nodebb restart
```

## Development

Run `npm test` in the source checkout. In the prepared local development copy, `./sandbox.sh` starts the fixture at http://127.0.0.1:18891. Stop it with Ctrl+C and run `docker stop pd-cms-nodebb`. The local database trusts local connections. Use only for isolated development.

MIT licence. See LICENSE. Mountain logo by Plandalf.
