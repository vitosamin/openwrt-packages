'use strict';
'require baseclass';
'require rpc';

document.head.append(E('style', {'type': 'text/css'}, `<style type="text/css">
.br4temp-grid{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 6px 0;}
.br4temp-card{position:relative;overflow:hidden;flex:0 1 210px;max-width:220px;border:1px solid var(--border-color-medium,#d4d4d4);border-radius:8px;padding:10px 13px 10px;background:var(--background-color-low,#f7f8fa);--accent:#2f8f5b;}
[data-darkmode="true"] .br4temp-card{background:var(--background-color-high,#1f1f1f);--accent:#62c18f;}
.br4temp-card.warm{--accent:#e69500;}
.br4temp-card.hot{--accent:#d32f2f;}
[data-darkmode="true"] .br4temp-card.warm{--accent:#ffb347;}
[data-darkmode="true"] .br4temp-card.hot{--accent:#ff6b6b;}
.br4temp-card:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--accent);}
.br4temp-head{font-size:78%;font-weight:600;letter-spacing:.04em;text-transform:uppercase;opacity:.75;}
.br4temp-value{font-size:1.65em;line-height:1.15;font-weight:600;margin:0 0 6px;font-variant-numeric:tabular-nums;}
.br4temp-unit{font-size:.52em;font-weight:500;margin-left:4px;opacity:.8;}
.br4temp-bar{height:4px;border-radius:4px;background:rgba(128,128,128,.2);overflow:hidden;}
.br4temp-fill{height:100%;border-radius:inherit;background:var(--accent);}
</style>
`));

return baseclass.extend({
	title: _('Temperature'),
	callSensors: rpc.declare({
		object: 'luci.temp-status',
		method: 'getSensors',
		expect: { '': {} }
	}),

	formatTemp: function(mc) {
		return Number((mc / 1000).toFixed(1));
	},

	labelFor: function(name) {
		var ru = ((typeof L !== 'undefined' && L.env && L.env.lang === 'ru')
			|| (document.documentElement.lang || '').toLowerCase().indexOf('ru') === 0);
		name = String(name || '');
		if (/^cpu_thermal$/i.test(name))
			return ru ? 'Процессор' : 'Processor';
		if (/(nvme|drivetemp|disk)/i.test(name))
			return ru ? 'Диск' : 'Disk';
		return name.replace(/_/g, ' ').replace(/\b\w/g, function(c) { return c.toUpperCase(); });
	},

	load: function() {
		return this.callSensors();
	},

	render: function(data) {
		var sensors = data && data.sensors;
		var temps = data && data.temp;
		var cards = [];

		if (sensors && temps) {
			Object.keys(sensors).forEach(function(k) {
				(sensors[k] || []).forEach(function(sensor) {
					(sensor.sources || []).forEach(function(src) {
						var mc = temps[src.path];
						if (mc === undefined || mc === null)
							return;
						var temp = this.formatTemp(mc);
						var cls = temp >= 85 ? 'hot' : (temp >= 70 ? 'warm' : 'normal');
						var bar = Math.max(0, Math.min(100, temp));
						cards.push(E('div', { 'class': 'br4temp-card ' + cls }, [
							E('div', { 'class': 'br4temp-head' }, this.labelFor(sensor.title || sensor.item)),
							E('div', { 'class': 'br4temp-value' }, [
								String(temp),
								E('span', { 'class': 'br4temp-unit' }, '°C')
							]),
							E('div', { 'class': 'br4temp-bar' },
								E('div', { 'class': 'br4temp-fill', 'style': 'width:' + bar + '%' }))
						]));
					}, this);
				}, this);
			}, this);
		}

		if (cards.length === 0)
			return E('div', { 'class': 'br4temp-empty' }, E('em', {}, _('No temperature sensors available')));

		return E('div', { 'class': 'br4temp-grid' }, cards);
	}
});
