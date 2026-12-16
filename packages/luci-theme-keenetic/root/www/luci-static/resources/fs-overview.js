'use strict';'require baseclass';'require dom';'require network';'require fs-fit as fit';'require fs-chrome as chrome';const PAGE='admin-status-overview';const onPage=()=>document.body.getAttribute('data-page')===PAGE;const ROLES={[_('System')]:'sys',[_('Memory')]:'mem',[_('Storage')]:'sto'};const FS_METER_WARN=80;const FS_METER_DANGER=92;const FS_METER_INVERTED=new Set([_('Total Available'),_('Swap free')]);const FS_METER_NEUTRAL=new Set([_('Buffered'),_('Cached')]);function findProgressbarLabel(pg){const row=pg.closest('.cbi-value');let label=row?row.querySelector('.cbi-value-title'):null;if(!label){const tr=pg.closest('.tr');if(tr){const own=pg.closest('.td, td');const cell=tr.querySelector('.td, td');if(cell&&cell!==own)label=cell;}}
return label;}
function parseMeterPercent(title){const m=(/\((-?\d+)%\)\s*$/).exec(title)||(/(-?\d+)%\s*$/).exec(title);return m?parseInt(m[1],10):null;}
function annotateMeter(pg){const title=pg.getAttribute('title');const pc=parseMeterPercent(title);if(pc==null)return;const level=pc<0?0:(pc>100?100:pc);chrome.syncAttr(pg,'role','progressbar');chrome.syncAttr(pg,'aria-valuemin','0');chrome.syncAttr(pg,'aria-valuemax','100');chrome.syncAttr(pg,'aria-valuenow',String(level));chrome.syncAttr(pg,'aria-valuetext',title);const label=findProgressbarLabel(pg);const name=label?label.textContent.trim():'';chrome.syncAttr(pg,'aria-label',label?name:null);let dataLevel=null;if(!FS_METER_NEUTRAL.has(name)){const v=FS_METER_INVERTED.has(name)?100-level:level;dataLevel=v>=FS_METER_DANGER?'danger':(v>=FS_METER_WARN?'warn':null);}
chrome.syncAttr(pg,'data-fs-level',dataLevel);}
function annotateMeters(root){root.querySelectorAll('.cbi-progressbar[title]').forEach(annotateMeter);}
function headerEl(sec){return sec.querySelector('.cbi-title h3, :scope > h3');}
function sectionTitle(sec){const h=headerEl(sec);if(!h)return'';for(const n of h.childNodes){if(n.nodeType!==3)continue;const t=String(n.nodeValue||'').trim();if(t)return t;}
return'';}
function pillExpanded(label){return label.getAttribute('data-style')!=='active';}
function panelFor(h){const holder=h.closest('.cbi-title');return holder?holder.nextElementSibling:null;}
let _panelSeq=0;function wireDisclosure(sec){const h=headerEl(sec);const label=h&&h.querySelector('.label[data-indicator="poll-status"]');if(!h||!label)return;const panel=panelFor(h);if(panel&&!panel.id)panel.id='fs-ovl-panel-'+(_panelSeq++);chrome.syncAttr(h,'role','button');chrome.syncAttr(h,'tabindex','0');chrome.syncAttr(h,'aria-controls',panel?panel.id:null);chrome.syncAttr(h,'aria-expanded',pillExpanded(label)?'true':'false');chrome.syncAttr(label,'aria-hidden','true');if(h.dataset.fsWired)return;h.dataset.fsWired='1';h.addEventListener('click',(ev)=>{if(ev.target.closest?.('[data-indicator="poll-status"]')!==label)label.click();chrome.syncAttr(h,'aria-expanded',pillExpanded(label)?'true':'false');});chrome.wireActivate(h,()=>label.click());}
function hideEmptyCard(sec){if(sectionTitle(sec)==='-')sec.classList.add('fs-ovl-empty');}
function tidyCards(view){view.querySelectorAll('.cbi-section').forEach((sec)=>{hideEmptyCard(sec);wireDisclosure(sec);});}
let _wrapEl=null;function nameTooltips(view){for(const icon of view.querySelectorAll('img[src*="/port_"]')){const head=icon.closest('.ifacebox')?.firstElementChild;const name=head?head.textContent.trim():'';if(name&&head.title!==name)
head.title=name;}}
function arrange(){if(!onPage()){stopWatch();return;}
const view=document.getElementById('view');if(!view)return;nameTooltips(view);annotateMeters(view);tidyCards(view);if(_wrapEl&&_wrapEl.isConnected&&_wrapEl.parentElement===view&&_wrapEl.children.length===3)
return;const found={};view.querySelectorAll(':scope > .cbi-section').forEach((sec)=>{const r=ROLES[sectionTitle(sec)];if(r&&!found[r])found[r]=sec;});if(!(found.sys&&found.mem&&found.sto))return;const wrap=document.createElement('div');wrap.className='fs-ovl';found.sys.parentNode.insertBefore(wrap,found.sys);found.sys.classList.add('fs-ovl-sys');wrap.appendChild(found.sys);found.mem.classList.add('fs-ovl-mem');wrap.appendChild(found.mem);found.sto.classList.add('fs-ovl-sto');wrap.appendChild(found.sto);_wrapEl=wrap;}
let _observer=null;function stopWatch(){if(_observer)_observer.disconnect();_observer=null;_wrapEl=null;}
function watch(){const view=document.getElementById('view');const root=document.getElementById('maincontent');arrange();if(_observer||!view)
return;_observer=new MutationObserver(fit.frame(arrange));_observer.observe(root,{childList:true,subtree:true});}
function wire(){if(!onPage()){stopWatch();return;}
patchOverview();watch();}
function fillSection(inc,container,res){if(inc.failed)
return;let content=null;if(typeof inc.render==='function')
content=inc.render(res);else if(inc.content!=null)
content=inc.content;if(typeof inc.oneshot==='function'){inc.oneshot(res);inc.oneshot=null;}
if(content!=null){container.parentNode.style.display='';container.parentNode.classList.add('fade-in');if(!inc.hide)
dom.content(container,content);}}
let _inflight=null;let _inflightFor=null;function pollProgressive(includes,containers,first_load){if(_inflight&&_inflightFor===containers)
return first_load?Promise.resolve():_inflight;const run=network.flushCache().then(()=>Promise.all(includes.map((inc,i)=>{if(inc.hide&&!first_load)
return null;const loaded=(typeof inc.load==='function')?Promise.resolve(inc.load()).catch(()=>{inc.failed=true;}):Promise.resolve(null);return loaded.then((res)=>{try{fillSection(inc,containers[i],res);}
catch(e){console.error('footstrap: overview section failed',e);}});}).filter(Boolean))).then(()=>{const ssi=document.querySelector('div.includes');if(ssi){ssi.style.display='';ssi.classList.add('fade-in');}});_inflight=run.finally(()=>{if(_inflightFor===containers){_inflight=null;_inflightFor=null;}});_inflightFor=containers;_inflight.catch(()=>{});return first_load?Promise.resolve():_inflight;}
function patchOverview(){window.L.require('view.status.index').then((idx)=>{const proto=idx?Object.getPrototypeOf(idx):null;if(!proto||proto.__fsProgressive||typeof proto.poll_status!=='function')
return;proto.__fsProgressive=true;proto.poll_status=function(includes,containers,first_load){return pollProgressive(includes,containers,first_load);};}).catch((e)=>console.error('footstrap: overview progressive paint not applied',e));}
return baseclass.extend({wire,});