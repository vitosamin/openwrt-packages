'use strict';
'require view';
'require vtm-overview as vtm';

return view.extend({
	render: function() {
		var root = E('div', { 'class': 'vtm-loading' }, [ E('span', { 'class': 'spinning' }) ]);
		window.setTimeout(function() { vtm.wire(); }, 0);
		return root;
	}
});
