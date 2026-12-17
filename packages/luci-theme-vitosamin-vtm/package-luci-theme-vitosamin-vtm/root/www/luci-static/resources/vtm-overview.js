'use strict';
'require baseclass';
'require rpc';

var callSystem = rpc.declare({ object: 'system', method: 'info', expect: { '': {} } });
var callTemp = rpc.declare({ object: 'luci.temp-status', method: 'getTempStatus', expect: { '': {} } });
var callNetDump = rpc.declare({ object: 'network.interface', method: 'dump', expect: { '': {} } });
var callDevices = rpc.declare({ object: 'luci-rpc', method: 'getNetworkDevices', expect: { '': {} } });
var callWireless = rpc.declare({ object: 'luci-rpc', method: 'getWirelessDevices', expect: { '': {} } });
var callLeases = rpc.declare({ object: 'luci-rpc', method: 'getDHCPLeases', expect: { '': {} } });
var callWG = rpc.declare({ object: 'luci.wireguard', method: 'getWgInstances', expect: { '': {} } });
var callADG = rpc.declare({ object: 'adguardhome_vtm', method: 'status', expect: { '': {} } });
var callSingbox = rpc.declare({ object: 'singbox_status', method: 'status', expect: { '': {} } });

var css = [
	'.vtm-dash{max-width:none;margin:0;padding:0 0 24px}',
	'.vtm-dash-head{display:flex;align-items:flex-start;gap:14px;margin-bottom:16px}',
	'.vtm-dash-head h1{font-size:24px;letter-spacing:-.03em;margin:0;font-weight:700}',
	'.vtm-dash-head p{margin:5px 0 0;color:var(--fs-dim);font-size:11px}',
	'.vtm-dash-head .meta{margin-left:auto;display:flex;gap:8px;align-items:center}',
	'.vtm-stats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:15px}.vtm-stat{background:var(--fs-panel);border:1px solid var(--fs-border);border-radius:10px;padding:10px 12px;min-width:0}.vtm-stat-label{font-size:9px;text-transform:uppercase;letter-spacing:.07em;color:var(--fs-faint)}.vtm-stat-value{font-size:19px;line-height:1.2;font-weight:650;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}.vtm-stat-sub{font-size:9px;color:var(--fs-dim);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vtm-stock{margin-top:18px;display:grid;gap:12px}.vtm-stock .cbi-section{min-width:0}.vtm-duid{display:inline-block;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}.vtm-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:15px;align-items:stretch}.vtm-cols{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:15px;align-items:start}.vtm-col{display:flex;flex-direction:column;gap:15px;min-width:0}.vtm-bottom{display:grid;grid-template-columns:1fr 1fr;gap:15px}.vtm-bottom-single{grid-template-columns:1fr}',
	'.vtm-card{background:var(--fs-panel,var(--fs-panel-base,#1e242c));border:1px solid var(--fs-border,var(--fs-border-base,#323b46));border-radius:12px;padding:17px 18px;min-width:0;height:100%}',
	'.vtm-span8{grid-column:span 8}.vtm-span6{grid-column:span 6}.vtm-span4{grid-column:span 4}.vtm-span12{grid-column:span 12}',
	'.vtm-h{display:flex;align-items:flex-start;gap:12px;margin-bottom:12px}',
	'.vtm-title{font-size:14px;font-weight:700;letter-spacing:-.01em}',
	'.vtm-sub{font-size:10px;color:var(--fs-dim);margin-top:3px}',
	'.vtm-h .right{margin-left:auto;color:var(--fs-faint);font-size:10px}',
	'.vtm-dot{width:6px;height:6px;border-radius:50%;display:inline-block;background:var(--fs-good,#3ddc97)}',
	'.vtm-dot.bad{background:var(--fs-danger,#f17575)}.vtm-dot.warn{background:var(--fs-warn,#f2b84b)}.vtm-dot.gray{background:var(--fs-faint,#697481)}',
	'.vtm-tag{display:inline-flex;align-items:center;gap:6px;border-radius:99px;padding:3px 8px;font-size:10px;font-weight:600;background:color-mix(in srgb,var(--fs-good,#3ddc97) 10%,transparent);color:var(--fs-good,#3ddc97)}',
	'.vtm-wan-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
	'.vtm-wan{border:1px solid var(--fs-border);background:var(--fs-panel2,var(--fs-panel));border-radius:9px;padding:11px 12px}',
	'.vtm-wan-top{display:flex;align-items:center;gap:7px;margin-bottom:9px;font-size:11px;font-weight:700}',
	'.vtm-wan-ip{font-family:var(--fs-font-mono,ui-monospace,monospace);font-size:16px;font-weight:600;letter-spacing:-.02em;margin-bottom:8px}',
	'.vtm-kv{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:10px;color:var(--fs-dim)}',
	'.vtm-kv b{text-align:right;font-family:var(--fs-font-mono,ui-monospace,monospace);font-weight:500;color:var(--fs-text)}',
	'.vtm-foot{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--fs-border);margin-top:10px;padding-top:9px;font-size:10px;color:var(--fs-dim)}',
	'.vtm-foot .link{color:var(--fs-accent);text-decoration:none;font-weight:600}',
	'.vtm-svc{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--fs-border)}',
	'.vtm-svc:last-of-type{border-bottom:0}',
	'.vtm-svc .ico{width:28px;height:28px;border-radius:7px;display:grid;place-items:center;background:var(--fs-panel2);color:var(--fs-accent);flex:0 0 auto;font-size:12px;font-weight:700}',
	'.vtm-svc .name{font-size:11px;font-weight:600}.vtm-svc .meta{font-size:10px;color:var(--fs-dim);margin-top:2px}',
	'.vtm-svc .state{margin-left:auto;font-size:10px;color:var(--fs-good);white-space:nowrap}',
	'.vtm-svc .state .vtm-dot{margin-right:4px}',
	'.vtm-metrics{display:flex;gap:22px;flex-wrap:wrap;margin-bottom:7px}',
	'.vtm-metric .label{font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:var(--fs-faint);font-weight:700}',
	'.vtm-metric .value{font-family:var(--fs-font-mono,ui-monospace,monospace);font-size:24px;font-weight:600;letter-spacing:-.04em;margin-top:3px}',
	'.vtm-metric .value small{font-family:var(--fs-sans,system-ui,sans-serif);font-size:10px;font-weight:500;color:var(--fs-dim);letter-spacing:0}',
	'.vtm-chart{width:100%;height:150px;display:block;margin-top:6px}.vtm-hist-dot{animation:vtmPulse 2.6s ease-in-out infinite;transform-origin:center}@keyframes vtmPulse{0%,100%{opacity:.6}50%{opacity:1}}',
	'.vtm-legend{display:flex;gap:11px;font-size:10px;color:var(--fs-dim)}.vtm-legend i{width:7px;height:7px;border-radius:50%;display:inline-block;margin-right:4px}',
	'.vtm-tabs{display:inline-flex;border:1px solid var(--fs-border);border-radius:7px;padding:2px;background:var(--fs-panel2)}.vtm-tabs b{font-size:10px;padding:4px 8px;border-radius:5px;color:var(--fs-dim);font-weight:500}.vtm-tabs b.on{background:var(--fs-panel);color:var(--fs-text)}',
	'.vtm-meter-row{display:grid;grid-template-columns:56px 1fr 44px;align-items:center;gap:9px;margin:9px 0;font-size:10px;color:var(--fs-dim)}',
	'.vtm-meter{height:5px;background:var(--fs-track);border-radius:99px;overflow:hidden}.vtm-meter i{display:block;height:100%;border-radius:99px;background:var(--fs-accent)}.vtm-meter i.warn{background:var(--fs-warn)}',
	'.vtm-meter-row b{font-family:var(--fs-font-mono,ui-monospace,monospace);color:var(--fs-text);font-weight:500;text-align:right}',
	'.vtm-line{display:flex;justify-content:space-between;gap:10px;border-top:1px solid var(--fs-border);margin-top:10px;padding-top:9px;font-size:10px;color:var(--fs-dim)}.vtm-line b{font-family:var(--fs-font-mono,ui-monospace,monospace);color:var(--fs-text);font-weight:500}',
	'.vtm-ports{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.vtm-port{border:1px solid var(--fs-border);border-radius:8px;background:var(--fs-panel2);padding:8px;text-align:center}.vtm-port .pn{font-family:var(--fs-font-mono,ui-monospace,monospace);font-size:10px}.vtm-port .ps{font-size:10px;color:var(--fs-dim);margin-top:4px}',
	'.vtm-client{display:grid;grid-template-columns:1fr auto;gap:8px;padding:7px 0;border-bottom:1px solid var(--fs-border)}.vtm-client:last-child{border-bottom:0}.vtm-client .n{font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vtm-client .i{font-family:var(--fs-font-mono,ui-monospace,monospace);font-size:9px;color:var(--fs-dim);margin-top:2px}.vtm-client .t{font-size:10px;color:var(--fs-dim);text-align:right}',
	'.vtm-empty{font-size:11px;color:var(--fs-faint);padding:10px 0}',
	'.vtm-wifi{display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px solid var(--fs-border);font-size:11px}.vtm-wifi:last-child{border-bottom:0}.vtm-wifi .ssid{font-weight:600}.vtm-wifi .sub{font-size:10px;color:var(--fs-dim)}.vtm-wifi .cnt{margin-left:auto;font-family:var(--fs-font-mono,ui-monospace,monospace);font-size:11px}',
	'@media(max-width:1000px){.vtm-span8,.vtm-span6,.vtm-span4{grid-column:span 12}.vtm-grid{grid-template-columns:1fr}.vtm-wan-grid{grid-template-columns:1fr}.vtm-cols{grid-template-columns:1fr}.vtm-bottom{grid-template-columns:1fr}.vtm-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.vtm-stat-value{font-size:18px;white-space:normal;overflow:visible;text-overflow:clip}.vtm-stat-sub{white-space:normal;overflow:visible}}@media(max-width:420px){.vtm-stats{gap:8px}.vtm-stat{padding:10px}.vtm-stat-value{font-size:17px}}',
	'.vtm-temp-block .br4temp-grid{display:flex;gap:10px}.vtm-temp-block .br4temp-card{flex:1 1 100%!important;width:100%!important;max-width:none!important;box-sizing:border-box}',
].join('\n');

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function(c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
function fmtBytes(n) { n = Number(n) || 0; if (n >= 1073741824) return (n / 1073741824).toFixed(2) + ' ГБ'; if (n >= 1048576) return (n / 1048576).toFixed(1) + ' МБ'; if (n >= 1024) return (n / 1024).toFixed(0) + ' КБ'; return Math.round(n) + ' Б'; }
function fmtRate(n) { n = Number(n) || 0; if (n >= 1048576) return (n / 1048576).toFixed(1) + ' МБ/с'; if (n >= 1024) return (n / 1024).toFixed(0) + ' КБ/с'; return Math.round(n) + ' Б/с'; }
function fmtUp(sec) { sec = Number(sec) || 0; var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60); return (d ? d + 'д ' : '') + h + 'ч ' + m + 'м'; }
function fmtClock(sec) { var d = new Date((Number(sec) || 0) * 1000); return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); }

function parseTraffic(text) {
	var rows = String(text || '').trim().split('\n').map(function(l) {
		var p = l.trim().split(/\s+/); return p.length >= 3 ? { t: Number(p[0]), rx: Number(p[1]), tx: Number(p[2]) } : null;
	}).filter(Boolean).sort(function(a,b) { return a.t - b.t; });
	var points = [];
	for (var i = 1; i < rows.length; i++) {
		var dt = rows[i].t - rows[i-1].t;
		if (dt <= 0) continue;
		var rx = Math.max(0, (rows[i].rx - rows[i-1].rx) / dt);
		var tx = Math.max(0, (rows[i].tx - rows[i-1].tx) / dt);
		points.push({ t: rows[i].t, rx: rx, tx: tx });
	}
	return { rows: rows, points: points };
}

function smoothVals(vals, k) { var out = [vals[0]]; for (var i = 1; i < vals.length; i++) out.push(out[i-1] * (1 - k) + vals[i] * k); return out; }
function curvePath(points) { if (points.length < 2) return ''; var d = 'M ' + points[0].x.toFixed(1) + ' ' + points[0].y.toFixed(1); for (var i = 0; i < points.length - 1; i++) { var p0 = points[i-1] || points[i], p1 = points[i], p2 = points[i+1], p3 = points[i+2] || p2; var c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6, c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6; d += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1); } return d; }
function trafficSvg(points) {
	if (points.length < 2) return '<div class="vtm-empty">Сбор истории трафика только начался — данные появятся через пару минут.</div>';
	var w = 760, h = 150, topPad = 12, base = 130, n = points.length;
	var max = 1; points.forEach(function(p) { max = Math.max(max, p.rx, p.tx); });
	max = Math.max(max * 1.25, 1);
	function series(vals, color) {
		var vals0 = vals.map(function(v) { return Number(v) || 0; });
		var smooth = smoothVals(vals0, 0.45), pts = [];
		for (var i = 0; i < n; i++) pts.push({ x: (w - 12) * i / Math.max(1, n - 1) + 6, y: base - ((smooth[i] / max) * (base - topPad)) });
		var path = curvePath(pts), area = path + ' L ' + (w - 6) + ' ' + base + ' L 6 ' + base + ' Z', last = pts[pts.length - 1];
		var gid = 'vg' + Math.random().toString(36).slice(2, 8);
		return { path: path, area: area, color: color, gid: gid, last: last };
	}
	var down = series(points.map(function(p) { return p.rx; }), '#3ddc97');
	var up = series(points.map(function(p) { return p.tx; }), '#2bb6a3');
	var labels = '';
	for (var i = 0; i <= 4; i++) { var lx = 6 + (w - 12) * i / 4; labels += '<text x="' + lx.toFixed(1) + '" y="146" fill="#697481" font-size="9" font-family="system-ui,sans-serif" text-anchor="' + (i === 0 ? 'start' : i === 4 ? 'end' : 'middle') + '">' + ['−24 ч','−18 ч','−12 ч','−6 ч','сейчас'][i] + '</text>'; }
	return '<svg class="vtm-chart" viewBox="0 0 760 150" preserveAspectRatio="none" role="img" aria-label="Трафик за 24 часа">' +
		'<defs><linearGradient id="' + down.gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + down.color + '" stop-opacity=".16"/><stop offset="1" stop-color="' + down.color + '" stop-opacity="0"/></linearGradient>' +
		'<linearGradient id="' + up.gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + up.color + '" stop-opacity=".12"/><stop offset="1" stop-color="' + up.color + '" stop-opacity="0"/></linearGradient></defs>' +
		'<line x1="6" y1="' + base + '" x2="' + (w - 6) + '" y2="' + base + '" stroke="#29333e" stroke-width="1"/>' +
		'<path d="' + up.area + '" fill="url(#' + up.gid + ')"/><path d="' + down.area + '" fill="url(#' + down.gid + ')"/>' +
		'<path d="' + up.path + '" fill="none" stroke="' + up.color + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>' +
		'<path d="' + down.path + '" fill="none" stroke="' + down.color + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
		'<circle cx="' + down.last.x.toFixed(1) + '" cy="' + down.last.y.toFixed(1) + '" r="2.4" fill="' + down.color + '" class="vtm-hist-dot"/>' +
		'<circle cx="' + up.last.x.toFixed(1) + '" cy="' + up.last.y.toFixed(1) + '" r="2.2" fill="' + up.color + '" class="vtm-hist-dot"/>' + labels + '</svg>';
}

function compactDuid(root) {
	if (!root) return;
	root.querySelectorAll('table').forEach(function(table) {
		var headers = table.querySelectorAll('thead th, tr:first-child th');
		var index = -1;
		for (var i = 0; i < headers.length; i++) {
			if (String(headers[i].textContent || '').trim().toLowerCase() === 'duid') { index = i; break; }
		}
		if (index < 0) return;
		table.querySelectorAll('tr').forEach(function(tr) {
			var cell = tr.children[index];
			if (!cell || cell.tagName !== 'TD') return;
			var text = String(cell.textContent || '').trim();
			if (!text || text === '-') return;
			cell.setAttribute('title', text);
			cell.textContent = '';
			cell.appendChild(E('span', { 'class': 'vtm-duid' }, text));
		});
	});
}

function statCard(label, value, sub) { return E('div', { 'class': 'vtm-stat' }, [ E('div', { 'class': 'vtm-stat-label' }, label), E('div', { 'class': 'vtm-stat-value' }, value), E('div', { 'class': 'vtm-stat-sub' }, sub) ]); }
function trafficTotals(points) {
	var rx = 0, tx = 0, peak = 0;
	points.forEach(function(p) { rx += p.rx; tx += p.tx; peak = Math.max(peak, p.rx, p.tx); });
	return { rx: rx, tx: tx, peak: peak };
}


// OpenWrt 25.12 removed legacy L.itemlist, still used by stock Network include.
if (window.L && !window.L.itemlist) {
	window.L.itemlist = function(node, items) {
		var wrap = node || E('span');
		var table = E('table', { 'class': 'table' });
		for (var i = 0; i < items.length; i += 2) table.appendChild(E('tr', [ E('td', { 'class': 'td left' }, items[i] == null ? '' : items[i]), E('td', { 'class': 'td right' }, items[i+1] == null ? '' : items[i+1]) ]));
		wrap.appendChild(table);
		return wrap;
	};
	if (window.ui && !window.ui.itemlist) window.ui.itemlist = window.L.itemlist;
}

return baseclass.extend({
	wire: function() {
		var self = this;
		if (document.body.getAttribute('data-page') !== 'admin-status-overview') return;
		var host = document.getElementById('view');
		if (!host) { setTimeout(function(){ self.wire(); }, 50); return; }
		if (host.querySelector('.vtm-dash')) return;
		var root = E('div', { 'class': 'vtm-dash' });
		root.appendChild(E('style', {}, css));
		host.innerHTML = '';
		host.appendChild(root);
		var head = E('div', { 'class': 'vtm-dash-head' }, [
			E('div', {}, [ E('h1', {}, _('Overview')), E('p', {}, 'BPI-R4 · OpenWrt · ' + _('updating…')) ]),
			E('div', { 'class': 'meta' }, [ E('span', { 'class': 'vtm-tag' }, [ E('span', { 'class': 'vtm-dot' }), _('live') ]) ])
		]);
		var grid = E('div', { 'class': 'vtm-grid' });
		var stockHost = E('div', { 'class': 'vtm-stock' });
		root.appendChild(head); root.appendChild(grid); root.appendChild(stockHost);
		var mo = new MutationObserver(function(){ if (!host.querySelector('.vtm-dash')) self.wire(); });
		mo.observe(host, { childList: true });

		Promise.all([
			callSystem().catch(function(){return null;}), callTemp().catch(function(){return null;}), callNetDump().catch(function(){return null;}),
			callDevices().catch(function(){return null;}), callWireless().catch(function(){return null;}), callLeases().catch(function(){return null;}),
			callWG().catch(function(){return null;}), fetch('/luci-static/vtm/status.json?t=' + Date.now()).then(function(r){return r.json();}).catch(function(){return null;}), callADG().catch(function(){return null;}), callSingbox().catch(function(){return null;}),
			L.require('view.status.include.27_temperature').then(function(inc){ return inc.load().then(function(data){ return {inc:inc,data:data}; }); }).catch(function(){return null;})
		]).then(function(r) {
			var sys=r[0]||{}, temp=r[1]||{}, net=r[2]||{}, devs=r[3]||{}, wifi=r[4]||{}, leases=r[5]||{}, wg=r[6]||{}, st=r[7]||{}, adg=r[8]||{}, sb=r[9]||{}, tempInc=r[10]||null; var traffic={tsv:st.tsv||''}, cpu={cpu:st.cpu||0}, dns={dns:st.dns||''};
			var ifaces = (net.interface || []).filter(function(i){ return i.interface === 'wan' || i.interface === 'wan2'; });
			var tempVal = (temp['0'] && temp['0'][0] && temp['0'][0].sources && temp['0'][0].sources[0] && temp['0'][0].sources[0].temp) ? (temp['0'][0].sources[0].temp / 1000) : null;
			var wgInstalled = !!(wg && typeof wg === 'object' && Object.keys(wg).length > 0);
			var wgPeers = 0, wgOnline = 0; Object.keys(wg || {}).forEach(function(k){ var p=(wg[k].peers||[]); wgPeers += p.length; p.forEach(function(x){ var ts=Number(x.latest_handshake); if (ts && Date.now()/1000 - ts < 180) wgOnline++; }); });
			var leaseList = (leases.dhcp_leases || []);
			var wifiList = Array.isArray(wifi) ? wifi : ((wifi && wifi.devices) ? wifi.devices : []);
			var points = parseTraffic(traffic.tsv || '').points;
			var totals = trafficTotals(points);
			var ports = ['lan1','lan2','lan3','sfp-lan','sfp-wan','wan'];
			var cpuVal = Number(cpu.cpu) || 0;
			var memTotal = Number(sys.memory && sys.memory.total) || 0, memAvail = Number(sys.memory && sys.memory.available) || 0, memPct = memTotal ? Math.max(0, Math.round((memTotal - memAvail) / memTotal * 100)) : 0;
			var loadVals = (sys.load || []).map(function(x){ return (Number(x)/65536).toFixed(2); });			var lastRate = points.length ? points[points.length-1] : { rx: 0, tx: 0 };
			var pingVal = Number(st.ping) || 0;
			var statStrip = E('div', { 'class': 'vtm-stats' }, [
				statCard(_('Ping'), pingVal ? Math.round(pingVal) + ' мс' : '—', '1.1.1.1'),
				statCard(_('WAN speed'), '↓ ' + fmtRate(lastRate.rx), '↑ ' + fmtRate(lastRate.tx)),
				statCard('CPU', Math.round(cpuVal) + '%', 'load ' + ((sys.load || []).length ? (Number(sys.load[0]) / 65536).toFixed(2) : '—')),
				statCard(_('Temp.'), tempVal != null ? Math.round(tempVal) + '°C' : '—', _('CPU')),
				statCard('RAM', memPct + '%', fmtBytes(memAvail) + ' ' + _('free'))
			]);
			root.insertBefore(statStrip, grid);

			head.querySelector('p').textContent = 'BPI-R4 · ' + (sys.uptime ? 'uptime ' + fmtUp(sys.uptime) : 'OpenWrt') + ' · ' + new Date().toLocaleTimeString('ru-RU', {hour:'2-digit',minute:'2-digit'});

			var wanCard = E('section', { 'class': 'vtm-card vtm-span8' }, [
				E('div', { 'class': 'vtm-h' }, [ E('div', {}, [ E('div', { 'class': 'vtm-title' }, _('Internet')), E('div', { 'class': 'vtm-sub' }, 'WAN / PPPoE') ]) ]),
				E('div', { 'class': 'vtm-wan-grid' }, ifaces.length ? ifaces.map(function(i) {
					var dnsList = String(dns.dns || '').trim();
					return E('div', { 'class': 'vtm-wan' }, [
						E('div', { 'class': 'vtm-wan-top' }, [ E('span', { 'class': 'vtm-dot' + (i.up ? '' : ' bad') }), i.interface.toUpperCase(), E('span', { 'class': 'vtm-tag', 'style': 'margin-left:auto' }, (i.proto || '').toUpperCase()) ]),
						E('div', { 'class': 'vtm-wan-ip' }, (i['ipv4-address'] && i['ipv4-address'][0] && i['ipv4-address'][0].address) || '—'),
						E('div', { 'class': 'vtm-kv' }, [ E('span', {}, _('DNS')), E('b', {}, dnsList || 'auto'), E('span', {}, _('Uptime')), E('b', {}, fmtUp(i.uptime)) ])
					]);
				}) : [ E('div', { 'class': 'vtm-empty' }, _('No WAN data')) ]),
			]);

			var adgInstalled = !!(adg && (adg.running !== undefined || adg.version));
			var sbInstalled = !!(sb && (sb.singbox_running !== undefined || sb.connections !== undefined));
			var serviceRows = [], serviceNames = [];
			if (wgInstalled) {
				serviceNames.push('WireGuard');
				serviceRows.push(E('div', { 'class': 'vtm-svc' }, [ E('div', { 'class': 'ico' }, 'WG'), E('div', {}, [ E('div', { 'class': 'name' }, 'WireGuard'), E('div', { 'class': 'meta' }, wgPeers + ' пиров · ' + wgOnline + ' онлайн') ]), E('div', { 'class': 'state' }, [ E('span', { 'class': 'vtm-dot' + (wgOnline ? '' : ' warn') }), wgOnline ? 'работает' : 'нет активных' ]) ]));
			}
			if (adgInstalled) {
				serviceNames.push('AdGuardHome');
				serviceRows.push(E('div', { 'class': 'vtm-svc' }, [ E('div', { 'class': 'ico' }, 'AG'), E('div', {}, [ E('div', { 'class': 'name' }, 'AdGuardHome'), E('div', { 'class': 'meta' }, (adg.running ? 'работает' : 'остановлен') + (adg.version ? ' · ' + adg.version : '')) ]), E('div', { 'class': 'state' }, [ E('span', { 'class': 'vtm-dot' + (adg.running ? '' : ' bad') }), adg.running ? 'работает' : 'остановлен' ]) ]));
			}
			if (sbInstalled) {
				serviceNames.push('sing-box');
				serviceRows.push(E('div', { 'class': 'vtm-svc' }, [ E('div', { 'class': 'ico' }, 'SB'), E('div', {}, [ E('div', { 'class': 'name' }, 'sing-box'), E('div', { 'class': 'meta' }, (sb.connections || 0) + ' соединений') ]), E('div', { 'class': 'state' }, [ E('span', { 'class': 'vtm-dot' + (sb.singbox_running ? '' : ' bad') }), sb.singbox_running ? 'работает' : 'остановлен' ]) ]));
			}
			var servicesCard = serviceRows.length ? E('section', { 'class': 'vtm-card vtm-span4' }, [
				E('div', { 'class': 'vtm-h' }, [ E('div', {}, [ E('div', { 'class': 'vtm-title' }, _('Services')), E('div', { 'class': 'vtm-sub' }, serviceNames.join(' · ')) ]) ])
			].concat(serviceRows)) : null;
			if (!servicesCard) { wanCard.classList.remove('vtm-span8'); wanCard.classList.add('vtm-span12'); }
			var trafficCard = E('section', { 'class': 'vtm-card vtm-span8' }, [
				E('div', { 'class': 'vtm-h' }, [ E('div', {}, [ E('div', { 'class': 'vtm-title' }, _('Traffic · 24 hours')), E('div', { 'class': 'vtm-sub' }, _('incoming / outgoing')) ]), E('div', { 'class': 'vtm-legend', 'style': 'margin-left:auto' }, [ E('span', {}, [ E('i', { 'style': 'background:#3ddc97' }), _('Incoming') ]), E('span', {}, [ E('i', { 'style': 'background:#2bb6a3' }), _('Outgoing') ]) ]) ]),
				E('div', { 'class': 'vtm-metrics' }, [ E('div', { 'class': 'vtm-metric' }, [ E('div', { 'class': 'label' }, _('Received')), E('div', { 'class': 'value' }, fmtBytes(totals.rx)) ]), E('div', { 'class': 'vtm-metric' }, [ E('div', { 'class': 'label' }, _('Sent')), E('div', { 'class': 'value' }, fmtBytes(totals.tx)) ]), E('div', { 'class': 'vtm-metric' }, [ E('div', { 'class': 'label' }, _('Peak')), E('div', { 'class': 'value' }, fmtRate(totals.peak)) ]) ]),
				(function(){ var c = E('div', {}); c.innerHTML = trafficSvg(points); return c; })()
			]);

			var tempWidget = null;
			if (tempInc && tempInc.inc && typeof tempInc.inc.render === 'function') {
				try { tempWidget = tempInc.inc.render(tempInc.data); } catch (e) { tempWidget = null; }
			}
			var tempRow = tempWidget ? E('div', { 'class': 'vtm-temp-block' }, [ E('div', { 'class': 'vtm-sub' }, _('Temperature')), tempWidget ]) : E('div', { 'class': 'vtm-meter-row' }, [ E('span', {}, _('Temp.')), E('div', { 'class': 'vtm-meter' }, [ E('i', { 'class': 'warn', 'style': 'width:' + Math.min(100, tempVal ? tempVal : 0) + '%' }) ]), E('b', {}, tempVal == null ? '—' : tempVal.toFixed(0) + '°C') ]);
			var systemCard = E('section', { 'class': 'vtm-card vtm-span4' }, [
				E('div', { 'class': 'vtm-h' }, [ E('div', {}, [ E('div', { 'class': 'vtm-title' }, _('System')), E('div', { 'class': 'vtm-sub' }, 'CPU · RAM · ' + _('Temperature')) ]) ]),
				E('div', { 'class': 'vtm-meter-row' }, [ E('span', {}, 'CPU'), E('div', { 'class': 'vtm-meter' }, [ E('i', { 'style': 'width:' + Math.min(100, cpuVal) + '%' }) ]), E('b', {}, cpuVal + '%') ]),
				E('div', { 'class': 'vtm-meter-row' }, [ E('span', {}, 'RAM'), E('div', { 'class': 'vtm-meter' }, [ E('i', { 'style': 'width:' + memPct + '%' }) ]), E('b', {}, memPct + '%') ]),
				tempRow,
				E('div', { 'class': 'vtm-line' }, [ E('span', {}, 'Load average'), E('b', {}, loadVals.join(' · ') || '—') ]),
				E('div', { 'class': 'vtm-line' }, [ E('span', {}, 'Uptime'), E('b', {}, fmtUp(sys.uptime)) ])
			]);

			var wifiCard = null;
			if (wifiList.length) wifiCard = E('section', { 'class': 'vtm-card' }, [
				E('div', { 'class': 'vtm-h' }, [ E('div', {}, [ E('div', { 'class': 'vtm-title' }, 'Wi-Fi'), E('div', { 'class': 'vtm-sub' }, _('wireless networks')) ]) ]),
				wifiList.slice(0, 4).map(function(w) { return E('div', { 'class': 'vtm-wifi' }, [ E('span', { 'class': 'ssid' }, w.ifname || w.name || 'wifi') ]); })
			]);

			var upPorts = ports.filter(function(name) { var d = devs[name]; return !!(d && d.up); });
			var portsCard = upPorts.length ? E('section', { 'class': 'vtm-card' }, [
				E('div', { 'class': 'vtm-h' }, [ E('div', {}, [ E('div', { 'class': 'vtm-title' }, _('Ports')), E('div', { 'class': 'vtm-sub' }, _('physical interfaces')) ]) ]),
				E('div', { 'class': 'vtm-ports' }, upPorts.map(function(name) { var d = devs[name] || {}; var speed = d.link && d.link.speed; return E('div', { 'class': 'vtm-port' }, [ E('div', { 'class': 'pn' }, String(d.name || name).toUpperCase()), E('div', { 'class': 'ps' }, ([1000,10000,2500].indexOf(speed)>=0 ? (speed/1000) + ' Гбит' : (speed ? speed + ' Мбит' : 'link'))) ]); }))
			]) : null;

			var clientsCard = E('section', { 'class': 'vtm-card vtm-span8' }, [
				E('div', { 'class': 'vtm-h' }, [ E('div', {}, [ E('div', { 'class': 'vtm-title' }, _('Clients')), E('div', { 'class': 'vtm-sub' }, _('active devices')) ]), E('div', { 'class': 'right' }, String(leaseList.length)) ]),
				E('div', {}, leaseList.slice(0, 4).map(function(l) { return E('div', { 'class': 'vtm-client' }, [ E('div', {}, [ E('div', { 'class': 'n' }, l.hostname || l.ipaddr), E('div', { 'class': 'i' }, l.ipaddr) ]), E('div', { 'class': 't' }, l.hostname ? '' : 'DHCP') ]); }))
			]);

			var gridItems = [ wanCard ]; if (servicesCard) gridItems.push(servicesCard); gridItems.push(trafficCard, systemCard, clientsCard);
			if (wifiCard) { gridItems.push(wifiCard); if (portsCard) { portsCard.classList.add('vtm-span12'); gridItems.push(portsCard); } }
			else if (portsCard) { portsCard.classList.add('vtm-span4'); gridItems.push(portsCard); }
			else { clientsCard.classList.remove('vtm-span8'); clientsCard.classList.add('vtm-span12'); }
			gridItems.forEach(function(card) { grid.appendChild(card); });

			// Ниже компактного VTM-обзора — подробные штатные секции LuCI
			// (System, Memory, Storage, Network, DHCP, MultiWAN). Штатный
			// шаблон при этом не грузится: секции встраиваются в наш view.
			// Безопасные штатные include-модули. Рендерим сами, без stock view.status.index:
			// он тянет Network с устаревшим L.itemlist и рвёт весь блок.
			var safeNames = ['10_system', '20_memory', '25_storage', '40_dhcp', '90_mwan3'];
			Promise.all(safeNames.map(function(n) { return L.require('view.status.include.' + n); })).then(function(includes) {
				includes.forEach(function(inc, idx) {
					var host = E('div');
					stockHost.appendChild(E('section', { 'class': 'cbi-section' }, [ E('div', { 'class': 'cbi-title' }, [ E('h3', {}, inc.title || safeNames[idx]) ]), host ]));
					var loaded = (typeof inc.load === 'function') ? inc.load() : Promise.resolve(null);
					Promise.resolve(loaded).then(function(data) {
						var content = (typeof inc.render === 'function') ? inc.render(data) : (inc.content || null);
						return Promise.resolve(content);
					}).then(function(content) { if (content) { host.appendChild(content); compactDuid(host); } }).catch(function(e) { console.error('vtm: include ' + safeNames[idx] + ' failed', e); });
				});
			}).catch(function(e) { console.error('vtm: detail includes failed', e); });
		});
	}
});
