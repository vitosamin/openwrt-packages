'use strict';
'require view';
'require fs';
'require poll';
'require ui';

var SVGNS = 'http://www.w3.org/2000/svg';

var lang = '';
try {
	if (window.L && L.env) lang = L.env.lang || L.env.language || '';
	if (!lang && document.documentElement) lang = document.documentElement.getAttribute('lang') || '';
	if (!lang && navigator.language) lang = navigator.language;
} catch (e) {}
var isRu = /^ru\b/i.test(String(lang || ''));
var RU = {
	'Fan Control': 'Охлаждение',
	'BPI-R4 Cooling': 'Охлаждение BPI-R4',
	'CPU temperature, fan PWM and a custom curve': 'Температура процессора, ШИМ вентилятора и своя кривая',
	'PWM load': 'PWM нагрузка',
	'CPU temperature': 'Температура CPU',
	'Service': 'Сервис',
	'Mode': 'Режим',
	'Manual loop': 'Ручной контур',
	'Service running': 'Сервис работает',
	'Service stopped': 'Сервис остановлен',
	'Silent': 'Тишина',
	'Quiet mode': 'Тихий режим',
	'Active cooling': 'Активное охлаждение',
	'Maximum': 'Максимум',
	'Cooling curve': 'Кривая охлаждения',
	'Temperature → PWM, linear interpolation between points': 'Температура → PWM, линейная интерполяция между точками',
	'Settings': 'Настройки',
	'Changes are applied to the running service on save': 'Изменения применяются к работающему сервису сразу после сохранения',
	'Fan control enabled': 'Управление вентилятором включено',
	'Start temperature, °C': 'Температура старта, °C',
	'100% PWM temperature, °C': 'Температура 100% PWM, °C',
	'Minimum PWM': 'Минимальный PWM',
	'Maximum PWM': 'Максимальный PWM',
	'Panic threshold, °C': 'Аварийный порог, °C',
	'Hysteresis, °C': 'Гистерезис, °C',
	'Poll, sec': 'Опрос, сек',
	'Save and apply': 'Сохранить и применить',
	'Applying…': 'Применяю…',
	'Saved': 'Сохранено',
	'Error': 'Ошибка',
	'Apply failed: ': 'Не удалось применить: ',
	'No response from br4-fan-status': 'Нет ответа от br4-fan-status',
	'service rejected settings': 'сервис отклонил настройки',
	'Fan settings applied': 'Настройки вентилятора применены',
	'Control enabled': 'Управление включено',
	'Control disabled': 'Управление выключено',
	'panic': 'авария',
	'The loop owns PWM directly; on sensor failure or overheat it goes to full speed.': 'Контур управляет PWM напрямую; при отказе датчика или перегреве включается максимум.',
	'No fan tachometer is connected, so RPM is not shown. Minimum PWM 50: this fan may not start from 0. Below 40 °C it still holds 50.': 'Датчик оборотов на плате не подключён, поэтому RPM не показывается. Минимальный PWM 50: с нуля вентилятор на этой плате может не стартовать. Ниже 40 °C он всё равно держит 50.'
};
function t(en) { return isRu ? (RU[en] || en) : en; }

function svgEl(tag, attrs, text) {
	var el = document.createElementNS(SVGNS, tag);
	if (attrs) Object.keys(attrs).forEach(function(k) { el.setAttribute(k, attrs[k]); });
	if (text != null) el.textContent = text;
	return el;
}

function clamp(v, lo, hi) { v = Number(v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; }

return view.extend({
	fetchStatus: function() {
		return L.resolveDefault(fs.exec_direct('/usr/bin/br4-fan-status', []), '').then(function(out) {
			try { return JSON.parse(out); } catch (e) { return { service: false, error: t('No response from br4-fan-status') }; }
		});
	},

	load: function() { return this.fetchStatus(); },

	applyStatus: function(d) {
		if (!d || d.error) return;
		var self = this;
		this.data = d;
		this.e('fan-temp').textContent = d.temp + '°C';
		this.e('fan-pwm').textContent = d.pwm_pct + '%';
		this.e('fan-pwm-raw').textContent = d.pwm + ' / 255';
		this.e('fan-state').textContent = d.pwm_pct === 0 ? t('Silent') : (d.pwm_pct < 55 ? t('Quiet mode') : (d.pwm_pct < 85 ? t('Active cooling') : t('Maximum')));
		this.e('fan-policy').textContent = d.policy === 'user_space' ? t('Manual loop') : d.policy;
		this.e('fan-svc').textContent = d.service ? t('Service running') : t('Service stopped');
		this.e('fan-svc').className = 'fan-pill ' + (d.service ? 'fan-pill-ok' : 'fan-pill-bad');
		this.e('fan-ring').style.setProperty('--fan-pct', d.pwm_pct + '%');
		this.e('fan-ring').setAttribute('aria-label', 'PWM ' + d.pwm_pct + '%');
		this.drawCurve(this.page.querySelector('#fan-curve-svg'), d);
		this.curveMeta.textContent = d.low_temp + '°C → ' + d.low_pwm + ' PWM, ' + d.max_temp + '°C → ' + d.max_pwm + ', ' + t('panic') + ' ' + d.panic_temp + '°C';
	},

	e: function(id) { return (this.page || document).querySelector('#' + id); },

	drawCurve: function(svg, d) {
		if (!svg) return;
		svg.replaceChildren();
		var W = 520, H = 220, L = 42, R = 506, T = 18, B = 180;
		var X = function(t) { return L + (clamp(t, 20, 100) - 20) / 80 * (R - L); };
		var Y = function(p) { return B - clamp(p, 0, 255) / 255 * (B - T); };
		for (var tt = 20; tt <= 100; tt += 20) {
			svg.appendChild(svgEl('line', { x1: X(tt), y1: T, x2: X(tt), y2: B, stroke: 'var(--fan-line)', 'stroke-width': 1 }));
			svg.appendChild(svgEl('text', { x: X(tt), y: B + 18, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--fan-muted)' }, tt + '°'));
		}
		for (var p = 0; p <= 100; p += 25) {
			var py = Y(p * 2.55);
			svg.appendChild(svgEl('line', { x1: L, y1: py, x2: R, y2: py, stroke: 'var(--fan-line)', 'stroke-width': 1 }));
			svg.appendChild(svgEl('text', { x: L - 6, y: py + 4, 'text-anchor': 'end', 'font-size': 10, fill: 'var(--fan-muted)' }, p + '%'));
		}
		var pts = [[d.low_temp, d.low_pwm], [d.max_temp, d.max_pwm], [d.panic_temp, 255]];
		var poly = pts.map(function(v) { return X(v[0]) + ',' + Y(v[1]); }).join(' ');
		svg.appendChild(svgEl('polyline', { points: poly, fill: 'none', stroke: 'var(--fan-accent)', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
		svg.appendChild(svgEl('line', { x1: X(d.panic_temp), y1: T, x2: X(d.panic_temp), y2: B, stroke: 'var(--fan-danger)', 'stroke-width': 1, 'stroke-dasharray': '4 4' }));
		svg.appendChild(svgEl('text', { x: X(d.panic_temp), y: T + 12, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--fan-danger)' }, t('panic') + ' ' + d.panic_temp + '°'));
		pts.forEach(function(v) {
			svg.appendChild(svgEl('circle', { cx: X(v[0]), cy: Y(v[1]), r: 4, fill: 'var(--fan-card)', stroke: 'var(--fan-accent)', 'stroke-width': 2 }));
		});
		var cx = X(d.temp), cy = Y(d.pwm);
		svg.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 12, fill: 'var(--fan-accent)', opacity: 0.18 }));
		svg.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 5, fill: 'var(--fan-accent)', stroke: 'var(--fan-card)', 'stroke-width': 2 }));
		svg.appendChild(svgEl('text', { x: Math.min(Math.max(cx, L + 8), R - 8), y: Math.max(cy - 14, T + 8), 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: 'var(--fan-text)' }, d.temp + '°C'));
	},

	render: function(d) {
		var self = this;
		var css = [
			'.fan-page{--fan-bg:#141414;--fan-card:#1e1e1e;--fan-text:#f0f0f0;--fan-muted:#a3a3a3;--fan-line:#343434;--fan-accent:#00b894;--fan-danger:#ff6b6b;--fan-ok:#4ade80;--fan-bad:#fca5a5;background:var(--fan-bg);color:var(--fan-text);border:1px solid #2d2d2d;border-radius:12px;padding:20px;max-width:1180px;margin:0 auto;box-shadow:0 2px 12px rgba(0,0,0,.35)}',
			'',
			'.fan-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin-bottom:18px}',
			'.fan-head h2{margin:0;font-size:24px;letter-spacing:-.02em}.fan-head p{margin:4px 0 0;color:var(--fan-muted);font-size:13px}',
			'.fan-pill{font-size:12px;font-weight:600;padding:5px 10px;border-radius:999px;background:var(--fan-line);color:var(--fan-muted);white-space:nowrap}',
			'.fan-pill-ok{background:rgba(0,184,148,.14);color:var(--fan-ok)}.fan-pill-bad{background:rgba(185,28,28,.12);color:var(--fan-bad)}',
			'.fan-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:16px}',
			'.fan-card{background:var(--fan-card);border:1px solid var(--fan-line);border-radius:16px;padding:18px;box-shadow:0 1px 2px rgba(15,23,42,.04)}',
			'.fan-hero{display:flex;align-items:center;gap:22px;flex-wrap:wrap;min-height:220px}',
			'.fan-ring{width:168px;height:168px;flex:0 0 168px;border-radius:50%;background:conic-gradient(var(--fan-accent) var(--fan-pct,0%),var(--fan-line) 0);display:grid;place-items:center;position:relative;transition:background .5s ease}',
			'.fan-ring::before{content:"";position:absolute;inset:11px;border-radius:50%;background:var(--fan-card)}',
			'.fan-ring-inner{position:relative;text-align:center}.fan-ring-inner b{font-size:37px;line-height:1;letter-spacing:-.04em}.fan-ring-inner span{display:block;margin-top:5px;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--fan-muted)}',
			'.fan-metrics{display:grid;grid-template-columns:1fr 1fr;gap:14px;flex:1;min-width:190px}',
			'.fan-metric span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:var(--fan-muted);margin-bottom:3px}.fan-metric b{font-size:22px;letter-spacing:-.03em;font-variant-numeric:tabular-nums}',
			'.fan-sub{font-size:12px;color:var(--fan-muted);margin-top:10px;line-height:1.45}',
			'.fan-card h3{margin:0 0 3px;font-size:15px}.fan-card .fan-kicker{font-size:12px;color:var(--fan-muted);margin:0 0 12px}',
			'.fan-curve-svg{width:100%;height:auto;display:block;overflow:visible}.fan-curve-meta{font-size:12px;color:var(--fan-muted);margin-top:8px}',
			'.fan-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px;margin-top:12px}',
			'.fan-field label{display:block;font-size:12px;font-weight:600;margin-bottom:5px}.fan-field input[type=number]{width:100%;height:38px;border:1px solid var(--fan-line);border-radius:9px;background:var(--fan-bg);color:var(--fan-text);padding:0 10px;font-variant-numeric:tabular-nums}',
			'.fan-switch{display:flex;align-items:center;gap:9px;font-size:13px;font-weight:600;padding:7px 0}.fan-switch input{width:18px;height:18px;accent-color:var(--fan-accent)}',
			'.fan-actions{display:flex;align-items:center;gap:12px;margin-top:16px;flex-wrap:wrap}.fan-btn{height:38px;border:0;border-radius:9px;padding:0 16px;font-weight:700;cursor:pointer;background:var(--fan-accent);color:#fff}.fan-btn:hover{filter:brightness(1.06)}.fan-btn:disabled{opacity:.6;cursor:wait}',
			'.fan-note{font-size:12px;color:var(--fan-muted);margin:12px 0 0;line-height:1.45}.fan-status{font-size:12px;color:var(--fan-muted)}',
			'@media(max-width:850px){.fan-grid{grid-template-columns:1fr}.fan-ring{width:142px;height:142px;flex-basis:142px}.fan-ring-inner b{font-size:31px}}',
			'@media(max-width:520px){.fan-page{padding:14px;border-radius:12px}.fan-head h2{font-size:20px}.fan-card{padding:14px}.fan-metrics{grid-template-columns:1fr 1fr}}'
		].join('\n');
		var st = document.createElement('style');
		st.textContent = css;
		st.textContent += '\n.fan-page{--fan-bg:var(--fs-bg,var(--background-color-high,#222));--fan-card:var(--fs-panel,var(--background-color-medium,#262626));--fan-text:var(--fs-text,var(--text-color-high,#bfbfbf));--fan-muted:var(--fs-dim,var(--text-color-medium,#8c8c8c));--fan-line:var(--fs-border-base,var(--border-color-medium,#444));--fan-accent:var(--fs-accent,var(--primary-color-high,#4da1c0));--fan-danger:var(--fs-danger,var(--error-color-high,#d15653));--fan-ok:var(--fs-good,var(--success-color-high,#00a66c));--fan-bad:var(--fs-danger,var(--error-color-high,#d15653));border-color:var(--fan-line);border-radius:8px;padding:16px;box-shadow:none}\n.fan-page .fan-head h2{font-size:20px}\n.fan-page .fan-card{border-radius:8px;padding:14px;box-shadow:none}\n.fan-page .fan-ring{width:144px;height:144px;flex-basis:144px}\n.fan-page .fan-ring-inner b{font-size:31px}\n.fan-page .fan-pill-ok{background:rgba(0,166,108,.16)}\n.fan-page .fan-pill-bad{background:rgba(209,86,83,.16)}\n.fan-page .fan-field input[type=number],.fan-page .fan-btn{border-radius:8px}\n.fan-page .fan-field input[type=number]{height:34px}.fan-page .fan-btn{height:34px;color:var(--fs-on-accent,#fff)}';
		document.head.appendChild(st);

		var enabled = document.createElement('input');
		enabled.type = 'checkbox'; enabled.id = 'fan-enabled'; enabled.checked = !!(d && d.enabled);

		function field(id, label, value, min, max) {
			var inp = E('input', { type: 'number', id: 'fan-' + id, min: min, max: max, step: 1 });
			inp.value = value != null ? value : '';
			return E('div', { class: 'fan-field' }, [E('label', { for: 'fan-' + id }, label), inp]);
		}

		var ring = E('div', { class: 'fan-ring', id: 'fan-ring' }, [
			E('div', { class: 'fan-ring-inner' }, [E('b', { id: 'fan-pwm' }, '—'), E('span', null, t('PWM load'))])
		]);

		var hero = E('section', { class: 'fan-card fan-hero' }, [
			ring,
			E('div', { style: 'flex:1;min-width:190px' }, [
				E('div', { style: 'font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--fan-muted);margin-bottom:2px' }, t('CPU temperature')),
				E('div', { style: 'display:flex;align-items:baseline;gap:8px' }, [E('b', { id: 'fan-temp', style: 'font-size:46px;letter-spacing:-.05em;line-height:1.1' }, '—'), E('span', { id: 'fan-state', style: 'font-size:12px;color:var(--fan-muted)' }, '')]),
				E('div', { id: 'fan-pwm-raw', class: 'fan-sub', style: 'margin-top:2px' }, ''),
				E('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:14px' }, [E('span', { id: 'fan-svc', class: 'fan-pill' }, t('Service')), E('span', { id: 'fan-policy', class: 'fan-pill' }, t('Mode'))]),
				E('div', { class: 'fan-sub' }, t('The loop owns PWM directly; on sensor failure or overheat it goes to full speed.'))
			])
		]);

		var curveSvg = document.createElementNS(SVGNS, 'svg');
		curveSvg.id = 'fan-curve-svg'; curveSvg.setAttribute('class', 'fan-curve-svg'); curveSvg.setAttribute('viewBox', '0 0 520 220'); curveSvg.setAttribute('role', 'img');
		var curveCard = E('section', { class: 'fan-card' }, [
			E('h3', null, t('Cooling curve')),
			E('p', { class: 'fan-kicker' }, t('Temperature → PWM, linear interpolation between points')),
			curveSvg,
			E('div', { id: 'fan-curve-meta', class: 'fan-curve-meta' }, '')
		]);

		var settings = E('section', { class: 'fan-card', style: 'margin-top:16px' }, [
			E('h3', null, t('Settings')),
			E('p', { class: 'fan-kicker' }, t('Changes are applied to the running service on save')),
			E('label', { class: 'fan-switch' }, [enabled, E('span', null, t('Fan control enabled'))]),
			E('div', { class: 'fan-form' }, [
				field('low_temp', t('Start temperature, °C'), d && d.low_temp, 20, 90),
				field('max_temp', t('100% PWM temperature, °C'), d && d.max_temp, 20, 100),
				field('low_pwm', t('Minimum PWM'), d && d.low_pwm, 0, 255),
				field('max_pwm', t('Maximum PWM'), d && d.max_pwm, 0, 255),
				field('panic_temp', t('Panic threshold, °C'), d && d.panic_temp, 30, 110),
				field('hysteresis', t('Hysteresis, °C'), d && d.hysteresis, 0, 20),
				field('poll', t('Poll, sec'), d && d.poll, 1, 300)
			]),
			E('div', { class: 'fan-actions' }, [
				E('button', { class: 'fan-btn', id: 'fan-save', type: 'button' }, t('Save and apply')),
				E('span', { class: 'fan-status', id: 'fan-save-status' }, '')
			]),
			E('p', { class: 'fan-note' }, t('No fan tachometer is connected, so RPM is not shown. Minimum PWM 50: this fan may not start from 0. Below 40 °C it still holds 50.'))
		]);

		var page = E('div', { class: 'fan-page' }, [
			E('div', { class: 'fan-head' }, [
				E('div', null, [E('h2', null, t('BPI-R4 Cooling')), E('p', null, t('CPU temperature, fan PWM and a custom curve'))]),
				E('span', { class: 'fan-pill', id: 'fan-head-state' }, t('Fan Control'))
			]),
			E('div', { class: 'fan-grid' }, [hero, curveCard]),
			settings
		]);

		this.page = page;
		this.curveMeta = page.querySelector('#fan-curve-meta');
		this.data = d;
		this.applyStatus(d || {});

		enabled.addEventListener('change', function() {
			self.e('fan-head-state').textContent = enabled.checked ? t('Control enabled') : t('Control disabled');
		});

		page.querySelector('#fan-save').addEventListener('click', function() {
			var args = ['set', enabled.checked ? '1' : '0',
				self.e('fan-low_temp').value.trim(), self.e('fan-max_temp').value.trim(),
				self.e('fan-low_pwm').value.trim(), self.e('fan-max_pwm').value.trim(),
				self.e('fan-panic_temp').value.trim(), self.e('fan-hysteresis').value.trim(), self.e('fan-poll').value.trim()
			];
			var btn = this; btn.disabled = true; self.e('fan-save-status').textContent = t('Applying…');
			fs.exec_direct('/usr/bin/br4-fan-api', args).then(function(out) {
				var r = {}; try { r = JSON.parse(out); } catch (e) {}
				if (!r.ok) throw new Error(r.error || t('service rejected settings'));
				return self.fetchStatus().then(function(fresh) { self.applyStatus(fresh); self.e('fan-save-status').textContent = t('Saved'); ui.addNotification(null, E('p', t('Fan settings applied')), 'success'); });
			}).catch(function(err) {
				self.e('fan-save-status').textContent = t('Error');
				ui.addNotification(null, E('p', t('Apply failed: ') + (err && err.message || err)), 'danger');
			}).finally(function() { btn.disabled = false; });
		});

		poll.add(L.bind(function() {
			return this.fetchStatus().then(function(fresh) { this.applyStatus(fresh); }.bind(this)).catch(function() {});
		}, this), 5);

		return page;
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
