<div class="container">
	<h2><img src="{relative_path}/plugins/nodebb-plugin-plandalf/images/logo.png" width="40" height="40" alt=""> Plandalf</h2>
	<form class="plandalf-settings d-flex flex-column gap-3 col-lg-7">
		<label>Plandalf host
			<input class="form-control" name="host" value="admin.plandalf.dev" required>
			<span class="form-text">Use a subdomain of plandalf.dev without a protocol or path. Deadline timers require your shop’s own host.</span>
		</label>
		<label>Default mode
			<select class="form-select" name="mode"><option value="live">Live</option><option value="test">Test</option></select>
		</label>
		<label>Header Buy button Checkout slug
			<input class="form-control" name="slug" placeholder="Leave blank to hide the button">
		</label>
		<label>Header Buy button text
			<input class="form-control" name="label" placeholder="Buy now">
		</label>
		<label><input class="form-check-input" type="checkbox" name="sitewide"> Load on every page</label>
		<button type="submit" class="btn btn-primary align-self-start">Save settings</button>
	</form>
</div>
