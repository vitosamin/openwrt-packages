'use strict';
'require view';
'require rpc';
'require poll';

var callStatus = rpc.declare({
	object: 'singbox_status',
	method: 'status',
	expect: { '': {} }
});

var callStartSingbox = rpc.declare({
	object: 'singbox_status',
	method: 'start_singbox',
	expect: { '': {} }
});

var callStopSingbox = rpc.declare({
	object: 'singbox_status',
	method: 'stop_singbox',
	expect: { '': {} }
});

var callSelectServer = rpc.declare({
	object: 'singbox_status',
	method: 'select_server',
	params: [ 'server' ],
	expect: { '': {} }
});

var callInstallVtm = rpc.declare({
	object: 'singbox_status',
	method: 'install_vtm',
	expect: { '': {} }
});

var callRestartSingbox = rpc.declare({
	object: 'singbox_status',
	method: 'restart_singbox',
	expect: { '': {} }
});

var callStartManager = rpc.declare({
	object: 'singbox_status',
	method: 'start_manager',
	expect: { '': {} }
});

var callStopManager = rpc.declare({
	object: 'singbox_status',
	method: 'stop_manager',
	expect: { '': {} }
});

var callRestartManager = rpc.declare({
	object: 'singbox_status',
	method: 'restart_manager',
	expect: { '': {} }
});

var css = [
	'.sb-page{max-width:1180px;margin:0 auto;padding:16px}',
	'.sb-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:16px}',
	'.sb-head h2{margin:0;font-size:20px;letter-spacing:-.01em}',
	'.sb-head p{margin:4px 0 0;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));font-size:13px}',
	'.sb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}',
	'.sb-card{background:var(--fs-panel,var(--background-color-medium,#262626));border:1px solid var(--fs-border-base,var(--border-color-medium,#444));border-radius:8px;padding:14px 16px}',
	'.sb-wide{grid-column:1/-1}',
	'.sb-label{font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));margin-bottom:6px}',
	'.sb-value{font-size:18px;font-weight:600;line-height:1.25;word-break:break-word;color:var(--fs-text,var(--text-color-high,#bfbfbf))}',
	'.sb-small{font-size:13px;font-weight:500;margin-top:4px}',
	'.sb-ok{color:var(--fs-good,var(--success-color-high,#00a66c))}',
	'.sb-bad{color:var(--fs-danger,var(--error-color-high,#d15653))}',
	'.sb-warn{color:var(--fs-warm,var(--warning-color-high,#e69500))}',
	'.sb-muted{color:var(--fs-dim,var(--text-color-medium,#8c8c8c))}',
	'.sb-servers{display:flex;flex-direction:column}',
	'.sb-server{display:grid;grid-template-columns:minmax(0,1fr) 70px 78px;gap:12px;align-items:center;padding:8px 0;border-top:1px solid var(--fs-border-base,var(--border-color-medium,#444));font-size:13px}',
	'.sb-server:first-child{border-top:0;padding-top:2px}',
	'.sb-sname{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--fs-text,var(--text-color-high,#bfbfbf))}',
	'.sb-current .sb-sname{font-weight:600}',
	'.sb-pproto{font-size:11px;letter-spacing:.04em;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));text-align:right}',
	'.sb-delay{font-variant-numeric:tabular-nums;text-align:right}',
	'.sb-controls{display:flex;gap:8px;flex-wrap:wrap}',
	'.sb-control-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}',
	'.sb-control-label{min-width:60px;font-size:12px;font-weight:600;color:var(--fs-dim,var(--text-color-medium,#8c8c8c))}',
	'.sb-server-select{height:30px;min-width:190px;max-width:100%;border:1px solid var(--fs-border-base,var(--border-color-medium,#444));border-radius:8px;background:var(--fs-bg,var(--background-color-high,#222));color:var(--fs-text,var(--text-color-high,#bfbfbf));padding:0 8px}',
	'.sb-warnbox{border-color:rgba(230,149,0,.5);color:var(--fs-warm,var(--warning-color-high,#e69500))}',
	'.sb-note{margin-top:12px;padding:10px 12px;border:1px solid var(--fs-border-base,var(--border-color-medium,#444));border-radius:8px;font-size:12px;color:var(--fs-dim,var(--text-color-medium,#8c8c8c))}',
	'.cbi-page-actions{display:none!important}',
	'@media(max-width:520px){.sb-server{grid-template-columns:minmax(0,1fr) 60px 68px;gap:8px}}'
].join('\n');

function fmtBytes(value) {
	var n = Number(value) || 0;
	var units = [ 'B', 'KB', 'MB', 'GB', 'TB' ];
	var i = 0;
	while (n >= 1024 && i < units.length - 1) {
		n /= 1024;
		i++;
	}
	return (i ? n.toFixed(1) : n) + ' ' + units[i];
}

function serverRow(s) {
	var delay = s.delay;
	var cls = delay == null ? 'sb-muted' : (delay < 150 ? 'sb-ok' : (delay < 300 ? 'sb-warn' : 'sb-bad'));
	return E('div', { 'class': 'sb-server' + (s.active ? ' sb-current' : '') }, [
		E('span', { 'class': 'sb-sname', 'title': s.tag || '' }, (s.active ? '● ' : '') + (s.name || s.tag)),
		E('span', { 'class': 'sb-pproto' }, String(s.protocol || '').toUpperCase()),
		E('span', { 'class': 'sb-delay ' + cls }, delay == null ? '—' : delay + ' ms')
	]);
}

return view.extend({
	load: function() {
		return callStatus();
	},

	render: function(data) {
		data = data || {};

		var root = E('div', { 'class': 'sb-page' }, [
			E('style', {}, css),
			E('div', { 'class': 'sb-head' }, [
				E('div', {}, [
					E('h2', {}, _('Singbox VTM')),
					E('p', {}, _('Status of our sing-box service and manager panel'))
				]),
				E('a', {
					'class': 'btn cbi-button cbi-button-action',
					'href': 'http://' + window.location.hostname + ':9091',
					'target': '_blank',
					'rel': 'noreferrer'
				}, _('Open panel'))
			]),
			E('div', { 'class': 'sb-grid' }, [
				E('div', { 'class': 'sb-card' }, [
					E('div', { 'class': 'sb-label' }, _('Services')),
					E('div', { 'class': 'sb-value', 'data-k': 'singbox_running' }, '—'),
					E('div', { 'class': 'sb-small', 'data-k': 'panel_running' }, '—')
				]),
				E('div', { 'class': 'sb-card' }, [
					E('div', { 'class': 'sb-label' }, _('Versions')),
					E('div', { 'class': 'sb-value', 'data-k': 'singbox_version' }, '—'),
					E('div', { 'class': 'sb-small', 'data-k': 'panel_version' }, '—')
				]),
				E('div', { 'class': 'sb-card' }, [
					E('div', { 'class': 'sb-label' }, _('Active outbound')),
					E('div', { 'class': 'sb-value', 'data-k': 'active' }, '—'),
					E('div', { 'class': 'sb-small', 'data-k': 'clash' }, '—')
				]),
				E('div', { 'class': 'sb-card' }, [
					E('div', { 'class': 'sb-label' }, _('Connections')),
					E('div', { 'class': 'sb-value', 'data-k': 'connections' }, '—')
				]),
				E('div', { 'class': 'sb-card' }, [
					E('div', { 'class': 'sb-label' }, _('Traffic')),
					E('div', { 'class': 'sb-value', 'data-k': 'download', 'title': _('Downloaded') }, '—'),
					E('div', { 'class': 'sb-small', 'data-k': 'upload', 'title': _('Uploaded') }, '—')
				]),
				E('div', { 'class': 'sb-card sb-wide' }, [
					E('div', { 'class': 'sb-label', 'data-k': 'serverlabel' }, _('Servers')),
					E('div', { 'class': 'sb-servers', 'data-k': 'serverlist' })
				]),
				E('div', { 'class': 'sb-card sb-wide' }, [
					E('div', { 'class': 'sb-label' }, _('Controls')),
					E('div', { 'class': 'sb-control-row' }, [
						E('span', { 'class': 'sb-control-label' }, _('Server')),
						E('select', { 'class': 'sb-server-select', 'data-k': 'server-select' }),
						E('button', { 'class': 'btn cbi-button cbi-button-action', 'type': 'button', 'data-action': 'apply-server' }, _('Apply'))
					]),
					E('div', { 'class': 'sb-control-row' }, [
						E('span', { 'class': 'sb-control-label' }, _('sing-box')),
						E('button', { 'class': 'btn cbi-button cbi-button-neutral', 'type': 'button', 'data-action': 'start-singbox' }, _('Start')),
						E('button', { 'class': 'btn cbi-button cbi-button-neutral', 'type': 'button', 'data-action': 'stop-singbox' }, _('Stop')),
						E('button', { 'class': 'btn cbi-button cbi-button-neutral', 'type': 'button', 'data-action': 'restart-singbox' }, _('Restart'))
					]),
					E('div', { 'class': 'sb-control-row' }, [
						E('span', { 'class': 'sb-control-label' }, _('manager')),
						E('button', { 'class': 'btn cbi-button cbi-button-neutral', 'type': 'button', 'data-action': 'start-manager' }, _('Start')),
						E('button', { 'class': 'btn cbi-button cbi-button-neutral', 'type': 'button', 'data-action': 'stop-manager' }, _('Stop')),
						E('button', { 'class': 'btn cbi-button cbi-button-neutral', 'type': 'button', 'data-action': 'restart-manager' }, _('Restart'))
					])
				]),
				E('div', { 'class': 'sb-card sb-wide' }, [
					E('div', { 'class': 'sb-label' }, _('VTM packages')),
					E('div', { 'class': 'sb-small' }, _('Installs the Keenetic theme, temperature widget, Singbox VTM and AdGuardHome VTM. Fan Control (Banana Pi R4) is not installed.')),
					E('div', { 'class': 'sb-control-row' }, [
						E('button', { 'class': 'btn cbi-button cbi-button-action', 'type': 'button', 'data-action': 'install-vtm' }, _('Install all'))
					])
				])
			]),
			E('div', { 'class': 'sb-note', 'data-k': 'note', 'hidden': 'hidden' }, ''),
			E('div', { 'class': 'sb-note sb-warnbox', 'data-k': 'warning', 'hidden': 'hidden' }, '')
		]);

		function set(key, text, cls) {
			var el = root.querySelector('[data-k="' + key + '"]');
			if (!el)
				return;
			el.textContent = text;
			if (cls)
				el.className = cls;
		}

		function refresh(d) {
			d = d || {};
			data = d;
			var sbRun = !!d.singbox_running;
			var pRun = !!d.panel_running;
			var panel = {};
			try {
				panel = JSON.parse(d.panel || '{}');
			} catch (e) {
				panel = {};
			}
			var servers = panel.servers || [];
			var activeServer = servers.filter(function(s) { return s.active; })[0];

			set('singbox_running', sbRun ? _('sing-box: running') : _('sing-box: stopped'), 'sb-value ' + (sbRun ? 'sb-ok' : 'sb-bad'));
			set('panel_running', pRun ? _('Manager: running') : _('Manager: stopped'), 'sb-small ' + (pRun ? 'sb-ok' : 'sb-bad'));
			set('singbox_version', d.singbox_version || '—');
			set('panel_version', d.panel_version ? _('Manager ') + d.panel_version : '—', 'sb-small');
			set('active', activeServer ? activeServer.name : (d.active || '—'));
			set('clash', d.clash_ok ? _('Clash API available') : _('Clash API unavailable'), 'sb-small ' + (d.clash_ok ? 'sb-ok' : 'sb-bad'));
			set('connections', String(d.connections || 0));
			set('download', '↓ ' + fmtBytes(d.download));
			set('upload', '↑ ' + fmtBytes(d.upload), 'sb-small');
			var warning = root.querySelector('[data-k="warning"]');
			if (warning) {
				warning.hidden = !!d.supported;
				if (!d.supported)
					warning.textContent = _('This page is built for OpenWrt 25.12.x; current release: ') + (d.release || '?');
			}

			if (panel.counts)
				set('serverlabel', _('Servers') + ' · ' + panel.counts.servers + ' / ' + _('groups') + ' ' + panel.counts.groups);

			var sel = root.querySelector('[data-k="server-select"]');
			if (sel) {
				var prev = sel.value;
				while (sel.firstChild)
					sel.removeChild(sel.firstChild);
				servers.forEach(function(s) {
					sel.appendChild(E('option', { 'value': s.tag }, s.name));
				});
				var has = function(tag) {
					return servers.some(function(s) { return s.tag === tag; });
				};
				if (prev && has(prev))
					sel.value = prev;
				else if (activeServer && has(activeServer.tag))
					sel.value = activeServer.tag;
				else if (servers[0])
					sel.value = servers[0].tag;
			}

			var list = root.querySelector('[data-k="serverlist"]');
			if (list) {
				while (list.firstChild)
					list.removeChild(list.firstChild);
				if (!servers.length) {
					list.appendChild(E('div', { 'class': 'sb-note' }, _('No server data')));
				} else {
					servers.forEach(function(s) {
						list.appendChild(serverRow(s));
					});
				}
			}
		}

		refresh(data);

		function bindRestart(action, rpcCall, question) {
			var btn = root.querySelector('[data-action="' + action + '"]');
			if (!btn)
				return;
			btn.addEventListener('click', function() {
				if (question && !confirm(question))
					return;
				btn.disabled = true;
				var note = root.querySelector('[data-k="note"]');
				if (note) { note.hidden = false; note.textContent = _('Restart requested…'); }
				rpcCall().then(function(r) {
					btn.disabled = false;
					if (note) note.textContent = r && r.ok ? _('Restarted') : _('Restart failed');
				}).catch(function() {
					btn.disabled = false;
					if (note) note.textContent = _('Restart failed');
				});
			});
		}

		var applyServer = root.querySelector('[data-action="apply-server"]');
		if (applyServer) {
			applyServer.addEventListener('click', function() {
				var sel = root.querySelector('[data-k="server-select"]');
				var server = sel && sel.value;
				if (!server || !confirm(_('Switch the active server?')))
					return;
				applyServer.disabled = true;
				var note = root.querySelector('[data-k="note"]');
				if (note) { note.hidden = false; note.textContent = _('Switching server…'); }
				callSelectServer(server).then(function(r) {
					applyServer.disabled = false;
					if (note) note.textContent = r && r.ok ? _('Server switched') : ((r && r.error) || _('Switch failed'));
					if (r && r.ok)
						return callStatus().then(refresh);
				}).catch(function() {
					applyServer.disabled = false;
					if (note) note.textContent = _('Switch failed');
				});
			});
		}

		var installVtm = root.querySelector('[data-action="install-vtm"]');
		if (installVtm) {
			installVtm.addEventListener('click', function() {
				if (!confirm(_('Install VTM theme, temperature widget and Singbox VTM? Fan Control is not installed.')))
					return;
				installVtm.disabled = true;
				var note = root.querySelector('[data-k="note"]');
				if (note) { note.hidden = false; note.textContent = _('Installing VTM packages…'); }
				callInstallVtm().then(function(r) {
					installVtm.disabled = false;
					if (note) note.textContent = r && r.ok ? (r.message || _('Installed')) : ((r && r.error) || _('Install failed'));
				}).catch(function() {
					installVtm.disabled = false;
					if (note) note.textContent = _('Install failed');
				});
			});
		}

		bindRestart('start-singbox', callStartSingbox, null);
		bindRestart('stop-singbox', callStopSingbox, _('Stop sing-box? VPN connections will be dropped.'));
		bindRestart('restart-singbox', callRestartSingbox, _('Restart sing-box? Active connections will be dropped.'));
		bindRestart('start-manager', callStartManager, null);
		bindRestart('stop-manager', callStopManager, _('Stop the manager panel?'));
		bindRestart('restart-manager', callRestartManager, _('Restart the manager panel?'));

		poll.add(function() {
			return callStatus().then(refresh);
		}, 5);

		return root;
	}
});
