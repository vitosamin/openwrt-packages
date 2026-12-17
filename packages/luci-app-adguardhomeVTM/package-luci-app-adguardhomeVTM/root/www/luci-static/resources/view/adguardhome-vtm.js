'use strict';
'require view';
'require rpc';

var callStatus = rpc.declare({ object: 'adguardhome_vtm', method: 'status', expect: { '': {} } });
var callStats = rpc.declare({ object: 'adguardhome_vtm', method: 'stats', expect: { '': {} } });
var callFilters = rpc.declare({ object: 'adguardhome_vtm', method: 'filters', expect: { '': {} } });
var callQuerylog = rpc.declare({ object: 'adguardhome_vtm', method: 'querylog', params: [ 'limit' ], expect: { '': {} } });
var callClients = rpc.declare({ object: 'adguardhome_vtm', method: 'clients', expect: { '': {} } });
var callRewrites = rpc.declare({ object: 'adguardhome_vtm', method: 'rewrites', expect: { '': {} } });
var callGetConfig = rpc.declare({ object: 'adguardhome_vtm', method: 'get_config', expect: { '': {} } });
var callSaveConfig = rpc.declare({ object: 'adguardhome_vtm', method: 'save_config', params: [ 'url', 'username', 'password' ], expect: { '': {} } });
var callSetProtection = rpc.declare({ object: 'adguardhome_vtm', method: 'set_protection', params: [ 'enabled' ], expect: { '': {} } });
var callSetFiltering = rpc.declare({ object: 'adguardhome_vtm', method: 'set_filtering', params: [ 'enabled', 'interval' ], expect: { '': {} } });
var callSetUrl = rpc.declare({ object: 'adguardhome_vtm', method: 'set_url', params: [ 'url', 'name', 'enabled' ], expect: { '': {} } });
var callAddRule = rpc.declare({ object: 'adguardhome_vtm', method: 'add_rule', params: [ 'rule' ], expect: { '': {} } });
var callDelRule = rpc.declare({ object: 'adguardhome_vtm', method: 'del_rule', params: [ 'rule' ], expect: { '': {} } });
var callAddRewrite = rpc.declare({ object: 'adguardhome_vtm', method: 'add_rewrite', params: [ 'domain', 'answer' ], expect: { '': {} } });
var callDelRewrite = rpc.declare({ object: 'adguardhome_vtm', method: 'del_rewrite', params: [ 'domain', 'answer' ], expect: { '': {} } });
var callClearQuerylog = rpc.declare({ object: 'adguardhome_vtm', method: 'clear_querylog', expect: { '': {} } });
var callRestart = rpc.declare({ object: 'adguardhome_vtm', method: 'restart', expect: { '': {} } });

var css = [
	'.ah-page{max-width:none;margin:0;padding:16px}',
	'.ah-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:14px}',
	'.ah-title{margin:0;font-size:24px;letter-spacing:-.03em}',
	'.ah-sub{margin:4px 0 0;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));font-size:12px}',
	'.ah-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
	'.ah-tabs{display:flex;gap:4px;border-bottom:1px solid var(--fs-border,var(--border-color-medium,#3a3a3a));margin-bottom:16px}',
	'.ah-tab{background:none;border:0;border-bottom:2px solid transparent;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));padding:9px 12px;font-size:12px;font-weight:600;cursor:pointer}',
	'.ah-tab:hover{color:var(--fs-text,var(--text-color-high,#d8d8d8))}',
	'.ah-tab.on{color:var(--fs-text,var(--text-color-high,#d8d8d8));border-bottom-color:var(--fs-accent,#3ddc97)}',
	'.ah-panel[hidden],.ah-tabs[hidden]{display:none!important}',
	'.ah-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:12px}',
	'.ah-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}',
	'.ah-card{background:var(--fs-panel,var(--fs-bg,var(--background-color-high,#1f1f1f)));border:1px solid var(--fs-border,var(--border-color-medium,#3a3a3a));border-radius:12px;padding:14px}',
	'.ah-wide{grid-column:1/-1}',
	'.ah-label{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));font-weight:700}',
	'.ah-card-title{font-size:14px;font-weight:700;margin:0 0 10px}',
	'.ah-value{font-size:24px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:4px;font-family:var(--fs-font-mono,ui-monospace,monospace)}',
	'.ah-small{font-size:12px;color:var(--fs-dim,var(--text-color-medium,#8c8c8c))}',
	'.ah-note{display:flex;gap:8px;align-items:center;border:1px solid var(--fs-border,var(--border-color-medium,#3a3a3a));border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:12px}',
	'.ah-note-err{border-color:rgba(230,80,80,.55);color:var(--fs-danger,#e07070)}',
	'.ah-badge{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700}',
	'.ah-badge-on{background:color-mix(in srgb,var(--fs-good,#3ddc97) 14%,transparent);color:var(--fs-good,#6dce96)}',
	'.ah-badge-off{background:color-mix(in srgb,var(--fs-danger,#e07070) 14%,transparent);color:var(--fs-danger,#e07070)}',
	'.ah-dot{width:7px;height:7px;border-radius:50%;background:currentColor}',
	'.ah-row{display:flex;gap:8px;align-items:center}',
	'.ah-row-between{justify-content:space-between}',
	'.ah-input,select.ah-input{background:var(--fs-bg,var(--background-color-high,#1f1f1f));color:var(--fs-text,var(--text-color-high,#d8d8d8));border:1px solid var(--fs-border,var(--border-color-medium,#3a3a3a));border-radius:8px;padding:7px 9px;font-size:12px;min-width:0;flex:1}',
	'.ah-input:focus{outline:2px solid var(--fs-accent,#5aa9e6);outline-offset:1px}',
	'.ah-btn{border:1px solid var(--fs-border,var(--border-color-medium,#3a3a3a));background:var(--fs-panel2,var(--background-color-medium,#272727));color:var(--fs-text,var(--text-color-high,#d8d8d8));border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}',
	'.ah-btn:hover{border-color:var(--fs-accent,#5aa9e6)}',
	'.ah-btn:disabled{opacity:.45;cursor:default}',
	'.ah-btn-primary{background:var(--fs-accent,#5aa9e6);border-color:var(--fs-accent,#5aa9e6);color:var(--fs-on-accent,#08121a)}',
	'.ah-btn-danger{color:var(--fs-danger,#e07070)}',
	'.ah-link{color:var(--fs-accent,#5aa9e6);text-decoration:none}',
	'.ah-list{display:flex;flex-direction:column;gap:2px}',
	'.ah-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--fs-border-soft,var(--border-color-low,#2e2e2e))}',
	'.ah-item:last-child{border-bottom:0}',
	'.ah-item-main{min-width:0;flex:1}',
	'.ah-item-name{font-size:12px;overflow-wrap:anywhere}',
	'.ah-item-meta{font-size:11px;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));margin-top:2px}',
	'.ah-scroll{max-height:320px;overflow:auto}',
	'.ah-setup summary{cursor:pointer;font-weight:700;font-size:13px}',
	'.ah-setup[open] summary{margin-bottom:10px}',
	'.ah-fields{display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;align-items:end}',
	'.ah-field{display:flex;flex-direction:column;gap:5px}',
	'.ah-field label{font-size:11px;color:var(--fs-dim,var(--text-color-medium,#8c8c8c))}',
	'.ah-hidden{display:none!important}',
	'.ah-empty{font-size:12px;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));padding:6px 0}',
	'.ah-switch{width:30px;height:17px;padding:0;border-radius:99px;border:0;background:var(--fs-border,#39454f);position:relative;cursor:pointer;flex:0 0 auto}',
	'.ah-switch:after{content:"";position:absolute;width:13px;height:13px;border-radius:50%;background:#aebbc8;top:2px;left:2px;transition:transform .15s ease-out}',
	'.ah-switch.on{background:var(--fs-accent,#3ddc97)}',
	'.ah-switch.on:after{background:var(--fs-on-accent,#0c2d20);transform:translateX(13px)}',
	'.ah-chart{width:100%;height:150px;display:block;margin-top:6px}.ah-chart-dot{animation:ahPulse 2.6s ease-in-out infinite;transform-origin:center}@keyframes ahPulse{0%,100%{opacity:.6}50%{opacity:1}}',
	'.ah-top{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
	'.ah-top-col h4{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:var(--fs-dim,var(--text-color-medium,#8c8c8c));margin:0 0 6px;font-weight:700}',
	'.ah-top-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:5px 0;font-size:12px}',
	'.ah-top-row .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
	'.ah-top-row b{font-family:var(--fs-font-mono,ui-monospace,monospace);font-size:11px;font-weight:500;color:var(--fs-dim,var(--text-color-medium,#8c8c8c))}',
	'.ah-top-row .bar{grid-column:1/-1;height:3px;border-radius:99px;background:var(--fs-track,#2b343e);overflow:hidden;margin-top:-2px}',
	'.ah-top-row .bar i{display:block;height:100%;background:var(--fs-accent,#3ddc97);border-radius:99px}',
	'.ah-query{display:grid;grid-template-columns:64px 1fr 1.6fr 90px;gap:8px;align-items:center;padding:6px 0;font-size:12px}',
	'.ah-query span{overflow-wrap:anywhere}',
	'.ah-query-head{color:var(--fs-dim,var(--text-color-medium,#8c8c8c));font-size:11px;border-bottom:1px solid var(--fs-border,var(--border-color-medium,#3a3a3a));padding-bottom:6px}',
	'.ah-query-row{border-bottom:1px solid var(--fs-border-soft,var(--border-color-low,#2e2e2e))}',
	'.ah-query-row:last-child{border-bottom:0}',
	'.ah-blocked{color:var(--fs-danger,#e07070)}',
	'.ah-time{color:var(--fs-dim,var(--text-color-medium,#8c8c8c));font-variant-numeric:tabular-nums}',
	'.ah-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}',
	'.ah-toolbar .ah-input{flex:0 1 220px}',
	'@media(max-width:820px){.ah-cols{grid-template-columns:1fr}.ah-fields{grid-template-columns:1fr}.ah-top{grid-template-columns:1fr}.ah-query{grid-template-columns:50px 1fr 1.2fr 70px}}',
	'@media(max-width:520px){.ah-page{padding:12px}.ah-head{gap:10px}.ah-title{font-size:20px}.ah-title{overflow-wrap:anywhere}}'
].join('\n');

function fmtNum(n) {
	var v = Number(n) || 0;
	if (v >= 1000000) return (v / 1000000).toFixed(1) + 'M';
	if (v >= 1000) return (v / 1000).toFixed(1) + 'k';
	return String(Math.round(v));
}

function fmtTime(s) {
	if (!s) return '';
	var d = new Date(s);
	if (isNaN(d.getTime())) return '';
	return d.toTimeString().slice(0, 8);
}

function errorText(r) {
	if (r && r.ok === false) return r.error || _('Request failed');
	return '';
}

function webUrl(cfg) {
	try {
		var u = new URL(cfg.url);
		return location.protocol + '//' + location.hostname + (u.port ? ':' + u.port : '');
	} catch (e) {
		return location.protocol + '//' + location.hostname + ':3000';
	}
}

function smoothVals(vals, k) { var out = [vals[0]]; for (var i = 1; i < vals.length; i++) out.push(out[i-1] * (1 - k) + vals[i] * k); return out; }
function curvePath(points) { if (points.length < 2) return ''; var d = 'M ' + points[0].x.toFixed(1) + ' ' + points[0].y.toFixed(1); for (var i = 0; i < points.length - 1; i++) { var p0 = points[i-1] || points[i], p1 = points[i], p2 = points[i+1], p3 = points[i+2] || p2; var c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6, c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6; d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1); } return d; }
function seriesSvg(q, b) {
	q = (q || []).map(Number); b = (b || []).map(Number);
	if (q.length < 2 && b.length < 2) return '';
	var n = Math.max(q.length, b.length), w = 760, h = 150, top = 12, base = 130;
	var max = Math.max(1, Math.max.apply(null, q.concat([0])) * 1.2, Math.max.apply(null, b.concat([0])) * 1.2);
	function series(vals, color) {
		var a = vals.map(function(v) { return Number(v) || 0; }); var sm = smoothVals(a, 0.45), pts = [];
		for (var i = 0; i < a.length; i++) pts.push({ x: (w - 12) * i / Math.max(1, a.length - 1) + 6, y: base - ((sm[i] / max) * (base - top)) });
		var path = curvePath(pts), area = path + ' L ' + (w - 6) + ' ' + base + ' L 6 ' + base + ' Z', last = pts[pts.length - 1];
		return { path: path, area: area, color: color, last: last, id: 'ag' + Math.random().toString(36).slice(2, 8) };
	}
	var qs = series(q, '#3ddc97'), bs = series(b, '#f17575');
	var labels = '';
	for (var i = 0; i <= 4; i++) { var lx = 6 + (w - 12) * i / 4; labels += '<text x="' + lx.toFixed(1) + '" y="146" fill="#697481" font-size="9" font-family="system-ui,sans-serif" text-anchor="' + (i === 0 ? 'start' : i === 4 ? 'end' : 'middle') + '">' + ['−24 ч','−18 ч','−12 ч','−6 ч','сейчас'][i] + '</text>'; }
	return '<svg class="ah-chart" viewBox="0 0 760 150" preserveAspectRatio="none" role="img" aria-label="' + _('Queries and blocked requests over time') + '">' +
		'<defs><linearGradient id="' + qs.id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + qs.color + '" stop-opacity=".16"/><stop offset="1" stop-color="' + qs.color + '" stop-opacity="0"/></linearGradient>' +
		'<linearGradient id="' + bs.id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + bs.color + '" stop-opacity=".10"/><stop offset="1" stop-color="' + bs.color + '" stop-opacity="0"/></linearGradient></defs>' +
		'<line x1="6" y1="' + base + '" x2="' + (w - 6) + '" y2="' + base + '" stroke="#29333e" stroke-width="1"/>' +
		'<path d="' + qs.area + '" fill="url(#' + qs.id + ')"/><path d="' + bs.area + '" fill="url(#' + bs.id + ')"/>' +
		'<path d="' + qs.path + '" fill="none" stroke="' + qs.color + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
		'<path d="' + bs.path + '" fill="none" stroke="' + bs.color + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>' +
		'<circle cx="' + qs.last.x.toFixed(1) + '" cy="' + qs.last.y.toFixed(1) + '" r="2.4" fill="' + qs.color + '" class="ah-chart-dot"/>' +
		'<circle cx="' + bs.last.x.toFixed(1) + '" cy="' + bs.last.y.toFixed(1) + '" r="2.2" fill="' + bs.color + '" class="ah-chart-dot"/>' + labels + '</svg>';
}
return view.extend({
	render: function() {
		var notes = E('div', { 'class': 'ah-note ah-note-err', 'data-k': 'note', 'hidden': 'hidden' }, '');
		var filterInterval = 24;
		var cfg = { url: 'http://127.0.0.1:3000', username: 'admin', has_password: false };
		var activeTab = 'protection';
		var queryRows = [];
		var allRules = [];

		var urlInput = E('input', { 'class': 'ah-input', 'type': 'url', 'placeholder': 'http://127.0.0.1:3000', 'data-k': 'cfg-url' });
		var userInput = E('input', { 'class': 'ah-input', 'type': 'text', 'placeholder': 'admin', 'data-k': 'cfg-user' });
		var passInput = E('input', { 'class': 'ah-input', 'type': 'password', 'placeholder': '', 'autocomplete': 'new-password', 'data-k': 'cfg-pass' });
		var saveBtn = E('button', { 'class': 'ah-btn ah-btn-primary', 'type': 'button', 'data-action': 'save-config' }, _('Save and connect'));
		var setup = E('details', { 'class': 'ah-card ah-setup ah-wide' }, [
			E('summary', {}, _('AdGuardHome connection')),
			E('div', { 'class': 'ah-fields' }, [
				E('div', { 'class': 'ah-field' }, [ E('label', {}, _('URL')), urlInput ]),
				E('div', { 'class': 'ah-field' }, [ E('label', {}, _('Username')), userInput ]),
				E('div', { 'class': 'ah-field' }, [ E('label', {}, _('Password')), passInput ])
			]),
			E('div', { 'class': 'ah-row', 'style': 'margin-top:10px' }, [
				saveBtn,
				E('span', { 'class': 'ah-small' }, _('Password is stored only on the router (root-only UCI config).'))
			])
		]);

		var openLink = E('a', { 'class': 'ah-btn', 'target': '_blank', 'rel': 'noopener' }, _('Open AdGuardHome'));
		var protectionBtn = E('button', { 'class': 'ah-btn', 'type': 'button', 'data-action': 'toggle-protection' }, _('Protection'));
		var refreshBtn = E('button', { 'class': 'ah-btn', 'type': 'button', 'data-action': 'refresh' }, _('Refresh'));
		var protectionBadge = E('span', { 'class': 'ah-badge ah-badge-on', 'data-k': 'protection-badge' }, [
			E('span', { 'class': 'ah-dot' }), E('span', { 'data-k': 'protection-text' }, '—')
		]);
		var versionText = E('span', { 'class': 'ah-small', 'data-k': 'version' }, '');

		var header = E('div', { 'class': 'ah-head' }, [
			E('div', {}, [
				E('h2', { 'class': 'ah-title' }, 'AdGuardHome VTM'),
				E('p', { 'class': 'ah-sub' }, _('DNS protection, filters and query log'))
			]),
			E('div', { 'class': 'ah-actions' }, [ protectionBadge, openLink, refreshBtn ])
		]);

		var tabBar = E('div', { 'class': 'ah-tabs', 'data-k': 'tabs' });
		var panels = {};
		[['protection', _('Protection')], ['journal', _('Journal')], ['clients', _('Clients')], ['connection', _('Connection')]].forEach(function(t) {
			var b = E('button', { 'class': 'ah-tab', 'type': 'button', 'data-tab': t[0] }, t[1]);
			b.addEventListener('click', function() { showTab(t[0]); });
			tabBar.appendChild(b);
		});

		/* Protection */
		var statQueries = E('div', { 'class': 'ah-value', 'data-k': 'stat-queries' }, '—');
		var statBlocked = E('div', { 'class': 'ah-value', 'data-k': 'stat-blocked' }, '—');
		var statPct = E('div', { 'class': 'ah-value', 'data-k': 'stat-pct' }, '—');
		var statAvg = E('div', { 'class': 'ah-value', 'data-k': 'stat-avg' }, '—');
		var statsGrid = E('div', { 'class': 'ah-grid' }, [
			E('div', { 'class': 'ah-card' }, [ E('div', { 'class': 'ah-label' }, _('Queries')), statQueries ]),
			E('div', { 'class': 'ah-card' }, [ E('div', { 'class': 'ah-label' }, _('Blocked')), statBlocked, E('div', { 'class': 'ah-small' }, _('of all queries')) ]),
			E('div', { 'class': 'ah-card' }, [ E('div', { 'class': 'ah-label' }, _('Blocked %')), statPct ]),
			E('div', { 'class': 'ah-card' }, [ E('div', { 'class': 'ah-label' }, _('Avg processing')), statAvg, E('div', { 'class': 'ah-small' }, 'ms') ])
		]);
		var statsChart = E('div', { 'data-k': 'stats-chart' }, '');
		var topDomains = E('div', { 'class': 'ah-top-col' }, []);
		var topClients = E('div', { 'class': 'ah-top-col' }, []);
		var topCard = E('div', { 'class': 'ah-card' }, [
			E('div', { 'class': 'ah-card-title' }, _('Top domains and clients')),
			E('div', { 'class': 'ah-top' }, [ topDomains, topClients ])
		]);

		var filtersEnabled = E('span', { 'class': 'ah-badge ah-badge-on', 'data-k': 'filter-badge' }, '—');
		var filterBtn = E('button', { 'class': 'ah-btn', 'type': 'button', 'data-action': 'toggle-filtering' }, _('Filtering'));
		var filtersList = E('div', { 'class': 'ah-list', 'data-k': 'filters' }, '');
		var filtersCard = E('div', { 'class': 'ah-card' }, [
			E('div', { 'class': 'ah-row ah-row-between', 'style': 'margin-bottom:10px' }, [
				E('div', { 'class': 'ah-card-title', 'style': 'margin:0' }, _('Filters')),
				E('div', { 'class': 'ah-row' }, [ filtersEnabled, filterBtn ])
			]),
			filtersList
		]);

		var rulesCount = E('span', { 'class': 'ah-small', 'data-k': 'rules-count' }, '');
		var rulesSearch = E('input', { 'class': 'ah-input', 'type': 'text', 'placeholder': _('Filter rules…'), 'data-k': 'rules-search', 'style': 'flex:0 1 160px' });
		var ruleInput = E('input', { 'class': 'ah-input', 'type': 'text', 'placeholder': '||example.com^', 'data-k': 'rule-input' });
		var ruleAdd = E('button', { 'class': 'ah-btn ah-btn-primary', 'type': 'button', 'data-action': 'add-rule' }, _('Add'));
		var rulesList = E('div', { 'class': 'ah-list ah-scroll', 'data-k': 'rules' }, '');
		var rulesCard = E('div', { 'class': 'ah-card' }, [
			E('div', { 'class': 'ah-row ah-row-between', 'style': 'margin-bottom:10px' }, [
				E('div', { 'class': 'ah-card-title', 'style': 'margin:0' }, _('User rules')),
				rulesCount
			]),
			E('div', { 'class': 'ah-row', 'style': 'margin-bottom:8px' }, [ ruleInput, ruleAdd ]),
			E('div', { 'class': 'ah-row', 'style': 'margin-bottom:8px' }, [ rulesSearch ]),
			rulesList
		]);

		var protectionPanel = E('div', { 'class': 'ah-panel', 'data-panel': 'protection' }, [
			E('div', { 'class': 'ah-card ah-wide' }, [
				E('div', { 'class': 'ah-row ah-row-between' }, [
					E('div', {}, [ E('div', { 'class': 'ah-label' }, _('Protection')), versionText ]),
					protectionBtn
				])
			]),
			E('div', { 'style': 'height:12px' }, ''),
			statsGrid,
			E('div', { 'class': 'ah-card ah-wide' }, [
				E('div', { 'class': 'ah-card-title' }, _('Queries and blocked over time')),
				statsChart
			]),
			E('div', { 'style': 'height:12px' }, ''),
			topCard,
			E('div', { 'style': 'height:12px' }, ''),
			E('div', { 'class': 'ah-cols' }, [ filtersCard, rulesCard ])
		]);

		/* Journal */
		var querySearch = E('input', { 'class': 'ah-input', 'type': 'text', 'placeholder': _('Search domain or client…') });
		var queryStatus = E('select', { 'class': 'ah-input' }, [
			E('option', { 'value': 'all' }, _('All statuses')),
			E('option', { 'value': 'blocked' }, _('Blocked')),
			E('option', { 'value': 'allowed' }, _('Allowed'))
		]);
		var queryList = E('div', { 'data-k': 'querylog' }, '');
		var clearLog = E('button', { 'class': 'ah-btn ah-btn-danger', 'type': 'button', 'data-action': 'clear-log' }, _('Clear log'));
		var queryCard = E('div', { 'class': 'ah-card' }, [
			E('div', { 'class': 'ah-row ah-row-between', 'style': 'margin-bottom:10px' }, [
				E('div', { 'class': 'ah-card-title', 'style': 'margin:0' }, _('Query log')),
				clearLog
			]),
			E('div', { 'class': 'ah-toolbar' }, [ querySearch, queryStatus ]),
			E('div', { 'class': 'ah-query ah-query-head ah-small' }, [
				E('span', {}, _('Time')), E('span', {}, _('Client')), E('span', {}, _('Domain')), E('span', {}, _('Status'))
			]),
			queryList
		]);
		var journalPanel = E('div', { 'class': 'ah-panel', 'data-panel': 'journal', 'hidden': 'hidden' }, [ queryCard ]);

		/* Clients */
		var clientsList = E('div', { 'class': 'ah-list ah-scroll', 'data-k': 'clients' }, '');
		var clientsCount = E('span', { 'class': 'ah-small', 'data-k': 'clients-count' }, '');
		var clientsCard = E('div', { 'class': 'ah-card' }, [
			E('div', { 'class': 'ah-row ah-row-between', 'style': 'margin-bottom:10px' }, [
				E('div', { 'class': 'ah-card-title', 'style': 'margin:0' }, _('Clients')),
				clientsCount
			]),
			clientsList
		]);
		var rewriteDomain = E('input', { 'class': 'ah-input', 'type': 'text', 'placeholder': _('example.com'), 'data-k': 'rewrite-domain' });
		var rewriteAnswer = E('input', { 'class': 'ah-input', 'type': 'text', 'placeholder': _('0.0.0.0'), 'data-k': 'rewrite-answer' });
		var rewriteAdd = E('button', { 'class': 'ah-btn ah-btn-primary', 'type': 'button', 'data-action': 'add-rewrite' }, _('Add'));
		var rewritesList = E('div', { 'class': 'ah-list ah-scroll', 'data-k': 'rewrites' }, '');
		var rewritesCard = E('div', { 'class': 'ah-card' }, [
			E('div', { 'class': 'ah-card-title' }, _('DNS rewrites')),
			E('div', { 'class': 'ah-row', 'style': 'margin-bottom:8px' }, [ rewriteDomain, rewriteAnswer, rewriteAdd ]),
			rewritesList
		]);
		var clientsPanel = E('div', { 'class': 'ah-panel', 'data-panel': 'clients', 'hidden': 'hidden' }, [
			E('div', { 'class': 'ah-cols' }, [ clientsCard, rewritesCard ])
		]);

		/* Connection */
		var restartBtn = E('button', { 'class': 'ah-btn ah-btn-danger', 'type': 'button', 'data-action': 'restart' }, _('Restart service'));
		var connectionPanel = E('div', { 'class': 'ah-panel', 'data-panel': 'connection', 'hidden': 'hidden' }, [
			setup,
			E('div', { 'class': 'ah-row', 'style': 'margin-top:12px' }, [ restartBtn ])
		]);

		panels = { protection: protectionPanel, journal: journalPanel, clients: clientsPanel, connection: connectionPanel };

		var root = E('div', { 'class': 'ah-page' }, [ header, tabBar, notes, protectionPanel, journalPanel, clientsPanel, connectionPanel ]);
		root.appendChild(E('style', {}, css));

		function showError(text) {
			notes.hidden = !text;
			notes.textContent = text || '';
		}

		function setText(key, text) {
			var el = root.querySelector('[data-k="' + key + '"]');
			if (el) el.textContent = text;
		}

		function showTab(name) {
			activeTab = name;
			tabBar.querySelectorAll('.ah-tab').forEach(function(b) {
				b.classList.toggle('on', b.getAttribute('data-tab') === name);
			});
			Object.keys(panels).forEach(function(k) {
				panels[k].hidden = (k !== name);
			});
		}

		function renderStatus(s) {
			var on = !!s.protection_enabled;
			var badge = root.querySelector('[data-k="protection-badge"]');
			if (badge) badge.className = 'ah-badge ' + (on ? 'ah-badge-on' : 'ah-badge-off');
			setText('protection-text', on ? _('Enabled') : _('Disabled'));
			setText('version', s.version ? ('AdGuardHome ' + s.version) : '');
			protectionBtn.textContent = on ? _('Disable protection') : _('Enable protection');
		}

		function renderStats(s) {
			var q = Number(s.num_dns_queries) || 0;
			var b = Number(s.num_blocked_filtering) || 0;
			setText('stat-queries', fmtNum(q));
			setText('stat-blocked', fmtNum(b));
			setText('stat-pct', q > 0 ? ((b / q) * 100).toFixed(1) + '%' : '0%');
			setText('stat-avg', (Number(s.avg_processing_time) || 0).toFixed(1));
			statsChart.innerHTML = seriesSvg(s.dns_queries || [], s.blocked_filtering || []);
			renderTop(topDomains, s.top_queried_domains || [], _('Domains'));
			renderTop(topClients, s.top_clients || [], _('Clients'));
		}

		function topItemRows(items) {
			return (items || []).slice(0, 6).map(function(x) {
				var k = Object.keys(x || {})[0];
				return k ? { name: k, count: Number(x[k]) || 0 } : null;
			}).filter(Boolean);
		}

		function renderTop(container, items, label) {
			container.textContent = '';
			container.appendChild(E('h4', {}, label));
			var rows = topItemRows(items);
			if (!rows.length) {
				container.appendChild(E('div', { 'class': 'ah-empty' }, _('No data')));
				return;
			}
			var max = Math.max.apply(null, rows.map(function(x) { return x.count; }).concat([1]));
			rows.forEach(function(x) {
				var bar = E('span', { 'class': 'bar' }, [ E('i', { 'style': 'width:' + Math.max(2, Math.round(x.count / max * 100)) + '%' }) ]);
				container.appendChild(E('div', { 'class': 'ah-top-row' }, [
					E('span', { 'class': 'name', 'title': x.name }, x.name),
					E('b', {}, fmtNum(x.count)),
					bar
				]));
			});
		}

		function renderFilters(f) {
			var enabled = !!f.enabled;
			filterInterval = Number(f.interval) || 24;
			var badge = root.querySelector('[data-k="filter-badge"]');
			if (badge) {
				badge.className = 'ah-badge ' + (enabled ? 'ah-badge-on' : 'ah-badge-off');
				badge.textContent = enabled ? _('Filtering on') : _('Filtering off');
			}
			filterBtn.textContent = enabled ? _('Disable filtering') : _('Enable filtering');
			filtersList.textContent = '';
			var list = f.filters || [];
			if (!list.length) {
				filtersList.appendChild(E('div', { 'class': 'ah-empty' }, _('No filters')));
			}
			list.forEach(function(x) {
				var sw = E('button', { 'class': 'ah-switch' + (x.enabled ? ' on' : ''), 'type': 'button', 'aria-pressed': x.enabled ? 'true' : 'false', 'title': x.enabled ? _('Disable filter') : _('Enable filter') });
				sw.addEventListener('click', function() {
					sw.disabled = true;
					setUrl(x.url, x.name || x.url, !x.enabled);
				});
				filtersList.appendChild(E('div', { 'class': 'ah-item' }, [
					E('div', { 'class': 'ah-item-main' }, [
						E('div', { 'class': 'ah-item-name' }, x.name || x.url),
						E('div', { 'class': 'ah-item-meta' }, fmtNum(x.rules_count) + ' ' + _('rules'))
					]),
					sw
				]));
			});
			allRules = (f.user_rules || []).slice();
			renderRules();
		}

		function renderRules() {
			var q = (rulesSearch.value || '').trim().toLowerCase();
			var rules = q ? allRules.filter(function(r) { return r.toLowerCase().indexOf(q) >= 0; }) : allRules;
			setText('rules-count', allRules.length + ' ' + _('rules'));
			rulesList.textContent = '';
			if (!rules.length) {
				rulesList.appendChild(E('div', { 'class': 'ah-empty' }, _('No custom rules')));
				return;
			}
			rules.forEach(function(rule) {
				var b = E('button', { 'class': 'ah-btn ah-btn-danger', 'type': 'button', 'title': _('Remove rule') }, '×');
				b.addEventListener('click', function() {
					b.disabled = true;
					callDelRule(rule).then(function() { return loadAll(); }).catch(function() { b.disabled = false; });
				});
				rulesList.appendChild(E('div', { 'class': 'ah-item' }, [
					E('div', { 'class': 'ah-item-main' }, [ E('div', { 'class': 'ah-item-name' }, rule) ]),
					b
				]));
			});
		}

		function renderQueryRows() {
			queryList.textContent = '';
			var search = (querySearch.value || '').trim().toLowerCase();
			var status = queryStatus.value || 'all';
			var rows = queryRows.filter(function(x) {
				var blocked = /^(Filtered|Blocked)/i.test(String(x.reason || ''));
				var name = String((x.question && x.question.name) || '').toLowerCase();
				var client = String(x.client || '').toLowerCase();
				if (status === 'blocked' && !blocked) return false;
				if (status === 'allowed' && blocked) return false;
				return !search || name.indexOf(search) >= 0 || client.indexOf(search) >= 0;
			});
			if (!rows.length) {
				queryList.appendChild(E('div', { 'class': 'ah-empty' }, _('No queries')));
				return;
			}
			rows.forEach(function(x) {
				var blocked = /^(Filtered|Blocked)/i.test(String(x.reason || ''));
				var name = (x.question && x.question.name) || '?';
				queryList.appendChild(E('div', { 'class': 'ah-query ah-query-row' }, [
					E('span', { 'class': 'ah-time' }, fmtTime(x.time)),
					E('span', {}, x.client || '?'),
					E('span', {}, name),
					E('span', { 'class': blocked ? 'ah-blocked' : '' }, blocked ? _('Blocked') : (x.status || '?'))
				]));
			});
		}

		function renderQuerylog(q) {
			queryRows = (q && q.data) || [];
			renderQueryRows();
		}

		function renderClients(c) {
			clientsList.textContent = '';
			var list = (c && c.clients) || [];
			var auto = (c && c.auto_clients) || [];
			setText('clients-count', list.length + ' ' + _('manual') + ' / ' + auto.length + ' ' + _('auto'));
			if (!list.length && !auto.length) {
				clientsList.appendChild(E('div', { 'class': 'ah-empty' }, _('No clients')));
				return;
			}
			list.slice(0, 30).forEach(function(x) {
				clientsList.appendChild(E('div', { 'class': 'ah-item' }, [
					E('div', { 'class': 'ah-item-main' }, [
						E('div', { 'class': 'ah-item-name' }, x.name || _('Unnamed')),
						E('div', { 'class': 'ah-item-meta' }, (x.ids || []).join(', '))
					])
				]));
			});
			if (!list.length) {
				auto.slice(0, 30).forEach(function(x) {
					clientsList.appendChild(E('div', { 'class': 'ah-item' }, [
						E('div', { 'class': 'ah-item-main' }, [
							E('div', { 'class': 'ah-item-name' }, x.name || _('Auto client')),
							E('div', { 'class': 'ah-item-meta' }, x.ip || '')
						])
					]));
				});
			}
		}

		function renderRewrites(list) {
			rewritesList.textContent = '';
			if (!list || !list.length) {
				rewritesList.appendChild(E('div', { 'class': 'ah-empty' }, _('No rewrites')));
				return;
			}
			list.forEach(function(x) {
				var b = E('button', { 'class': 'ah-btn ah-btn-danger', 'type': 'button', 'title': _('Remove rewrite') }, '×');
				b.addEventListener('click', function() {
					b.disabled = true;
					callDelRewrite(x.domain, x.answer).then(function() { return loadAll(); }).catch(function() { b.disabled = false; });
				});
				rewritesList.appendChild(E('div', { 'class': 'ah-item' }, [
					E('div', { 'class': 'ah-item-main' }, [
						E('div', { 'class': 'ah-item-name' }, x.domain),
						E('div', { 'class': 'ah-item-meta' }, x.answer)
					]),
					b
				]));
			});
		}

		function fail(x) {
			showError(errorText(x) || _('Request failed'));
		}

		function setProtection(on) {
			protectionBtn.disabled = true;
			callSetProtection(on).then(function(r) {
				protectionBtn.disabled = false;
				if (r && r.ok === false) { fail(r); return; }
				return loadAll();
			}).catch(function() { protectionBtn.disabled = false; showError(_('Failed to change protection')); });
		}

		function setUrl(url, name, enabled) {
			callSetUrl(url, name, enabled).then(function(r) {
				if (r && r.ok === false) { fail(r); return; }
				return loadAll();
			}).catch(function() { showError(_('Failed to change filter')); });
		}

		function loadAll() {
			return callGetConfig().then(function(c) {
				if (c && c.ok === false) { fail(c); return; }
				cfg = c || cfg;
				urlInput.value = cfg.url || '';
				userInput.value = cfg.username || '';
				passInput.placeholder = cfg.has_password ? _('Leave blank to keep saved password') : _('AdGuardHome admin password');
				openLink.href = webUrl(cfg);
				setup.open = !cfg.has_password;
				if (!cfg.has_password) {
					showTab('connection');
					tabBar.hidden = true;
					showError(_('Enter AdGuardHome admin credentials to connect.'));
					return;
				}
				showError('');
				tabBar.hidden = false;
				showTab(activeTab);
				return Promise.all([ callStatus(), callStats(), callFilters(), callQuerylog(100), callClients(), callRewrites() ]).then(function(r) {
					if (r[0] && r[0].ok === false) { fail(r[0]); return; }
					renderStatus(r[0] || {});
					renderStats(r[1] || {});
					renderFilters(r[2] || {});
					renderQuerylog(r[3] || {});
					renderClients(r[4] || {});
					renderRewrites((r[5] && r[5].rewrites) || []);
				});
			}).catch(function() {
				showError(_('Cannot read AdGuardHome settings'));
			});
		}

		saveBtn.addEventListener('click', function() {
			saveBtn.disabled = true;
			callSaveConfig((urlInput.value || '').trim(), (userInput.value || '').trim(), passInput.value || '').then(function(r) {
				saveBtn.disabled = false;
				if (r && r.ok === false) { fail(r); return; }
				passInput.value = '';
				return loadAll();
			}).catch(function() { saveBtn.disabled = false; showError(_('Failed to save connection settings')); });
		});

		protectionBtn.addEventListener('click', function() {
			var on = !root.querySelector('[data-k="protection-text"]').textContent || root.querySelector('[data-k="protection-text"]').textContent === _('Disabled');
			if (!confirm(on ? _('Enable protection?') : _('Disable protection? It will stop blocking ads and trackers.')))
				return;
			setProtection(on);
		});

		filterBtn.addEventListener('click', function() {
			var badge = root.querySelector('[data-k="filter-badge"]');
			var on = badge && badge.textContent === _('Filtering on');
			callSetFiltering(!on, filterInterval).then(function(r) {
				if (r && r.ok === false) { fail(r); return; }
				return loadAll();
			}).catch(function() { showError(_('Failed to change filtering')); });
		});

		ruleAdd.addEventListener('click', function() {
			var rule = (ruleInput.value || '').trim();
			if (!rule) return;
			ruleAdd.disabled = true;
			callAddRule(rule).then(function(r) {
				ruleAdd.disabled = false;
				if (r && r.ok === false) { fail(r); return; }
				ruleInput.value = '';
				return loadAll();
			}).catch(function() { ruleAdd.disabled = false; showError(_('Failed to add rule')); });
		});

		rulesSearch.addEventListener('input', renderRules);
		querySearch.addEventListener('input', renderQueryRows);
		queryStatus.addEventListener('change', renderQueryRows);

		rewriteAdd.addEventListener('click', function() {
			var domain = (rewriteDomain.value || '').trim();
			var answer = (rewriteAnswer.value || '').trim();
			if (!domain || !answer) return;
			rewriteAdd.disabled = true;
			callAddRewrite(domain, answer).then(function(r) {
				rewriteAdd.disabled = false;
				if (r && r.ok === false) { fail(r); return; }
				rewriteDomain.value = '';
				rewriteAnswer.value = '';
				return loadAll();
			}).catch(function() { rewriteAdd.disabled = false; showError(_('Failed to add rewrite')); });
		});

		clearLog.addEventListener('click', function() {
			if (!confirm(_('Clear the AdGuardHome query log?')))
				return;
			clearLog.disabled = true;
			callClearQuerylog().then(function(r) {
				clearLog.disabled = false;
				if (r && r.ok === false) { fail(r); return; }
				return loadAll();
			}).catch(function() { clearLog.disabled = false; showError(_('Failed to clear log')); });
		});

		refreshBtn.addEventListener('click', function() { loadAll(); });
		restartBtn.addEventListener('click', function() {
			if (!confirm(_('Restart the AdGuardHome service? DNS will be briefly unavailable.')))
				return;
			restartBtn.disabled = true;
			callRestart().then(function(r) {
				restartBtn.disabled = false;
				if (r && r.ok === false) { fail(r); return; }
				showError('');
				return loadAll();
			}).catch(function() { restartBtn.disabled = false; showError(_('Failed to restart AdGuardHome')); });
		});

		loadAll();

		return root;
	}
});
