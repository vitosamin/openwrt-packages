'use strict';
'require view';
'require rpc';
'require poll';
'require dom';
'require ui';

var callGetWgInstances = rpc.declare({ object: 'luci.wireguard', method: 'getWgInstances' });

var css = [
	'.vtm-wg{display:flex;flex-direction:column;gap:16px}',
	'.vtm-wg-top{display:flex;align-items:center;gap:12px;padding:4px 0 2px}',
	'.vtm-wg-top h2{margin:0}',
	'.vtm-wg-top .vtm-wg-refresh{margin-left:auto}',
	'.vtm-wg-btn{font:inherit;font-size:10px;padding:4px 9px;border:1px solid var(--fs-border);border-radius:6px;background:var(--fs-panel2);color:var(--fs-text);cursor:pointer}',
	'.vtm-wg-btn:hover{border-color:var(--fs-accent);color:var(--fs-accent)}',
	'.vtm-wg-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}',
	'.vtm-wg-stat{background:var(--fs-panel);border:1px solid var(--fs-border);border-radius:12px;padding:12px 14px;min-width:0}',
	'.vtm-wg-stat-label{font-size:9px;text-transform:uppercase;letter-spacing:.07em;color:var(--fs-faint)}',
	'.vtm-wg-stat-value{font-size:19px;font-weight:650;line-height:1.2;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}',
	'.vtm-wg-card{background:var(--fs-panel);border:1px solid var(--fs-border);border-radius:12px;padding:16px;min-width:0}',
	'.vtm-wg-insthead{display:flex;align-items:flex-start;gap:12px;margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid var(--fs-border);flex-wrap:wrap}',
	'.vtm-wg-insttitle{display:flex;align-items:center;gap:8px;min-width:0}',
	'.vtm-wg-insttitle h3{margin:0;font-size:17px}',
	'.vtm-wg-meta{font-size:10px;color:var(--fs-dim);white-space:nowrap}',
	'.vtm-wg-instactions{display:flex;align-items:center;gap:6px;margin-left:auto;flex-wrap:wrap}',
	'.vtm-wg-keycode{display:inline-block;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;padding:3px 6px;border:1px solid var(--fs-border);border-radius:5px;background:var(--fs-panel2);color:var(--fs-dim)}',
	'.vtm-wg-sub{font-size:10px;color:var(--fs-dim);margin:0 0 8px}',
	'.vtm-wg-tablewrap{overflow-x:auto}',
	'.vtm-wg table{width:100%;border-collapse:collapse;font-size:12px}',
	'.vtm-wg th{text-align:left;font-size:9px;text-transform:uppercase;letter-spacing:.06em;color:var(--fs-faint);font-weight:600;padding:7px 8px;border-bottom:1px solid var(--fs-border)}',
	'.vtm-wg td{padding:11px 8px;border-bottom:1px solid var(--fs-border);vertical-align:middle}',
	'.vtm-wg tr:last-child td{border-bottom:0}',
	'.vtm-wg-peer{display:flex;flex-direction:column;gap:3px;cursor:pointer}',
	'.vtm-wg-peer-name{font-weight:600;color:var(--fs-text)}',
	'.vtm-wg-peer-key{font-size:9px;color:var(--fs-dim);white-space:nowrap}',
	'.vtm-wg-badge{display:inline-flex;align-items:center;gap:5px;font-size:10px;padding:3px 7px;border-radius:20px;border:1px solid var(--fs-border);white-space:nowrap}',
	'.vtm-wg-badge:before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}',
	'.vtm-wg-badge.good{color:var(--fs-good);border-color:color-mix(in srgb,var(--fs-good) 35%,var(--fs-border))}',
	'.vtm-wg-badge.warn{color:var(--fs-warn);border-color:color-mix(in srgb,var(--fs-warn) 35%,var(--fs-border))}',
	'.vtm-wg-badge.bad{color:var(--fs-danger);border-color:color-mix(in srgb,var(--fs-danger) 35%,var(--fs-border))}',
	'.vtm-wg-empty{padding:30px 10px;text-align:center;color:var(--fs-dim)}',
	'.vtm-wg-modal{display:grid;gap:7px;min-width:min(480px,70vw)}',
	'.vtm-wg-modal-row{display:grid;grid-template-columns:140px minmax(0,1fr);gap:10px;font-size:12px}',
	'.vtm-wg-modal-row>span{color:var(--fs-dim)}',
	'.vtm-wg-modal-row code{word-break:break-all}',
	'.vtm-wg-loading{padding:30px 10px;text-align:center;color:var(--fs-dim)}',
	'@media(max-width:800px){.vtm-wg-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.vtm-wg-instactions{margin-left:0}}'
].join('\n');

function fmtBytes(n) {
	n = Number(n) || 0;
	if (n >= 1073741824) return (n / 1073741824).toFixed(2) + ' GB';
	if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
	if (n >= 1024) return (n / 1024).toFixed(0) + ' KB';
	return Math.round(n) + ' B';
}
function maskKey(k) {
	k = String(k || '');
	if (!k) return '—';
	return k.length > 12 ? k.slice(0, 5) + '…' + k.slice(-6) : k;
}
function ago(ts) {
	ts = Number(ts) || 0;
	if (!ts) return _('never');
	var s = Math.max(0, Math.floor(Date.now() / 1000 - ts));
	if (s < 60) return s + ' ' + _('s ago');
	if (s < 3600) return Math.floor(s / 60) + ' ' + _('m ago');
	if (s < 86401) return Math.floor(s / 3600) + ' ' + _('h ago');
	return _('over a day ago');
}
function fullDate(ts) {
	ts = Number(ts) || 0;
	if (!ts) return _('never');
	try { return new Date(ts * 1000).toLocaleString(); } catch (e) { return String(ts); }
}
function peerState(peer) {
	var ts = Number(peer.latest_handshake) || 0;
	if (!ts) return { label: _('never'), cls: 'bad' };
	return (Date.now() / 1000 - ts) < 180 ? { label: _('active'), cls: 'good' } : { label: _('idle'), cls: 'warn' };
}
function copyText(text) {
	if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
	return new Promise(function(resolve, reject) {
		var ta = document.createElement('textarea');
		ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
		document.body.appendChild(ta); ta.select();
		try { document.execCommand('copy') ? resolve() : reject(new Error('copy failed')); } catch (e) { reject(e); }
		finally { document.body.removeChild(ta); }
	});
}
function copyButton(text, label) {
	var b = E('button', { 'class': 'vtm-wg-btn', 'type': 'button' }, label || _('Copy'));
	b.addEventListener('click', function(ev) {
		ev.preventDefault(); ev.stopPropagation();
		copyText(text).then(function() { b.textContent = _('Copied'); setTimeout(function() { b.textContent = label || _('Copy'); }, 1400); }).catch(function() { b.textContent = _('Copy failed'); setTimeout(function() { b.textContent = label || _('Copy'); }, 1400); });
	});
	return b;
}
function modalRow(label, value) {
	return E('div', { 'class': 'vtm-wg-modal-row' }, [ E('span', {}, label), E('div', {}, value) ]);
}
function openInstance(iface) {
	ui.showModal(_('Instance Details'), [
		E('div', { 'class': 'vtm-wg-modal' }, [
			modalRow(_('Name'), iface.name || '—'),
			modalRow(_('Public Key'), E('code', {}, iface.public_key || '—')),
			modalRow(_('Listen Port'), iface.listen_port || '—'),
			modalRow(_('Firewall Mark'), iface.fwmark && iface.fwmark != 'off' ? iface.fwmark : _('none')),
			modalRow(_('Peers'), String((iface.peers || []).length))
		]),
		E('div', { 'class': 'right' }, [ E('button', { 'class': 'btn cbi-button', 'type': 'button', 'click': ui.hideModal }, _('Dismiss')) ])
	]);
}
function openPeer(peer) {
	ui.showModal(_('Peer Details'), [
		E('div', { 'class': 'vtm-wg-modal' }, [
			modalRow(_('Description'), peer.name || _('Untitled peer')),
			modalRow(_('Public Key'), E('code', {}, peer.public_key || '—')),
			modalRow(_('Endpoint'), peer.endpoint || '—'),
			modalRow(_('Allowed IPs'), (Array.isArray(peer.allowed_ips) && peer.allowed_ips.length) ? peer.allowed_ips.join(', ') : _('none')),
			modalRow(_('Received Data'), fmtBytes(peer.transfer_rx)),
			modalRow(_('Transmitted Data'), fmtBytes(peer.transfer_tx)),
			modalRow(_('Latest Handshake'), fullDate(peer.latest_handshake) + ' (' + ago(peer.latest_handshake) + ')'),
			modalRow(_('Keep-Alive'), (peer.persistent_keepalive && peer.persistent_keepalive != 'off') ? _('every %ds').format(Number(peer.persistent_keepalive) || 0) : _('none'))
		]),
		E('div', { 'class': 'right' }, [ E('button', { 'class': 'btn cbi-button', 'type': 'button', 'click': ui.hideModal }, _('Dismiss')) ])
	]);
}
function peerRow(peer) {
	var state = peerState(peer);
	var name = E('span', { 'class': 'vtm-wg-peer-name' }, peer.name || _('Untitled peer'));
	var key = E('code', { 'class': 'vtm-wg-peer-key' }, maskKey(peer.public_key));
	var nameWrap = E('div', { 'class': 'vtm-wg-peer' }, [ name, key ]);
	nameWrap.addEventListener('click', function() { openPeer(peer); });
	return E('tr', {}, [
		E('td', {}, [ nameWrap ]),
		E('td', {}, [ E('span', { 'class': 'vtm-wg-badge ' + state.cls }, state.label) ]),
		E('td', {}, [ peer.endpoint || '—' ]),
		E('td', {}, [ fmtBytes(peer.transfer_rx) ]),
		E('td', {}, [ fmtBytes(peer.transfer_tx) ]),
		E('td', {}, [ E('span', { 'title': fullDate(peer.latest_handshake) }, ago(peer.latest_handshake)) ])
	]);
}
function stat(label, value) {
	return E('div', { 'class': 'vtm-wg-stat' }, [ E('div', { 'class': 'vtm-wg-stat-label' }, label), E('div', { 'class': 'vtm-wg-stat-value' }, value) ]);
}
function instanceCard(iface, instName) {
	var peers = iface.peers || [];
	var active = peers.filter(function(p) { return peerState(p).cls === 'good'; }).length;
	var rx = 0, tx = 0;
	peers.forEach(function(p) { rx += Number(p.transfer_rx) || 0; tx += Number(p.transfer_tx) || 0; });
	var keyCode = E('code', { 'class': 'vtm-wg-keycode' }, '••••••••••••••••');
	var reveal = E('button', { 'class': 'vtm-wg-btn', 'type': 'button' }, _('Show key'));
	reveal.addEventListener('click', function() {
		var shown = reveal.getAttribute('data-shown') === '1';
		keyCode.textContent = shown ? '••••••••••••••••' : (iface.public_key || '—');
		reveal.setAttribute('data-shown', shown ? '0' : '1');
		reveal.textContent = shown ? _('Show key') : _('Hide key');
	});
	var detailsBtn = E('button', { 'class': 'vtm-wg-btn', 'type': 'button' }, _('Details'));
	detailsBtn.addEventListener('click', function() { openInstance(iface); });
	var head = E('div', { 'class': 'vtm-wg-insthead' }, [
		E('div', { 'class': 'vtm-wg-insttitle' }, [
			E('h3', {}, instName),
			E('span', { 'class': 'vtm-wg-meta' }, _('Port') + ' ' + (iface.listen_port || '—'))
		]),
		E('div', { 'class': 'vtm-wg-instactions' }, [
			keyCode, reveal,
			copyButton(iface.public_key || '', _('Copy key')),
			detailsBtn
		])
	]);
	var rows = peers.length ? peers.map(peerRow) : [ E('tr', {}, [ E('td', { 'colspan': '6', 'class': 'vtm-wg-empty' }, _('No peers configured')) ]) ];
	return E('section', { 'class': 'vtm-wg-card' }, [
		head,
		E('p', { 'class': 'vtm-wg-sub' }, active + ' ' + _('active') + ' / ' + peers.length + ' ' + _('peers') + ' · ↓ ' + fmtBytes(rx) + ' · ↑ ' + fmtBytes(tx)),
		E('div', { 'class': 'vtm-wg-tablewrap' }, [
			E('table', {}, [
				E('thead', {}, [ E('tr', {}, [ E('th', {}, _('Peer')), E('th', {}, _('Status')), E('th', {}, _('Endpoint')), E('th', {}, _('Received')), E('th', {}, _('Transmitted')), E('th', {}, _('Latest Handshake')) ]) ]),
				E('tbody', {}, rows)
			])
		])
	]);
}
function renderAll(ifaces) {
	ifaces = ifaces || {};
	var names = Object.keys(ifaces);
	var peerTotal = 0, online = 0, rx = 0, tx = 0;
	names.forEach(function(n) {
		(ifaces[n].peers || []).forEach(function(p) {
			peerTotal++;
			if (peerState(p).cls === 'good') online++;
			rx += Number(p.transfer_rx) || 0;
			tx += Number(p.transfer_tx) || 0;
		});
	});
	var top = E('div', { 'class': 'vtm-wg-summary' }, [
		stat(_('Instances'), String(names.length)),
		stat(_('Peers'), String(peerTotal) + ' · ' + online + ' ' + _('online')),
		stat(_('Received'), fmtBytes(rx)),
		stat(_('Transmitted'), fmtBytes(tx))
	]);
	if (!names.length) return E([], [ top, E('div', { 'class': 'vtm-wg-card vtm-wg-empty' }, _('No WireGuard interfaces configured.')) ]);
	return E([], [ top ].concat(names.map(function(n) { return instanceCard(ifaces[n], n); })));
}

return view.extend({
	render: function() {
		var refreshBtn = E('button', { 'class': 'vtm-wg-btn vtm-wg-refresh', 'type': 'button' }, _('Refresh'));
		var host = E('div', { 'class': 'vtm-wg-body' }, [ E('div', { 'class': 'vtm-wg-loading' }, _('Loading data…')) ]);
		var root = E('div', { 'class': 'vtm-wg' }, [
			E('style', {}, css),
			E('div', { 'class': 'vtm-wg-top' }, [
				E('h2', {}, _('WireGuard Status')),
				refreshBtn
			]),
			host
		]);
		var refresh = function() {
			return callGetWgInstances().then(function(ifaces) { dom.content(host, renderAll(ifaces)); }).catch(function(e) { console.error('vtm wireguard: ' + e); });
		};
		refreshBtn.addEventListener('click', refresh);
		refresh();
		poll.add(refresh, 5);
		return root;
	},
	handleReset: null, handleSaveApply: null, handleSave: null
});
