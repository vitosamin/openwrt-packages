'use strict';'require baseclass';function armGate(){if(!fittersEnabled())return;document.documentElement.dataset.fsFit='1';}
const _fitters=[];let _ro=null,_mo=null;function runAll(list,what){for(const fit of list){try{fit();}
catch(e){console.error('fs-fit: a '+what+' threw',e);}}}
function fittersEnabled(){try{return localStorage.getItem('fsFit')!=='off';}
catch(e){return true;}}
function run(records){if(!fittersEnabled())return;runAll(_fitters,'fitter');holdFloor(records);if(!_anchorPending)rememberRest();}
const SHRINKS='.cbi-section > div, .table, .Dashboard > div';const FLOORED='[data-fs-floor]';function holdFloor(records){if(scrolling()||!fittersEnabled())return;const host=document.getElementById('view');if(!host)return;const boxes=new Set();host.querySelectorAll(SHRINKS).forEach((el)=>{let box=el,cs=window.getComputedStyle(el);while(box!==host&&cs.display.startsWith('table')){box=box.parentElement;cs=window.getComputedStyle(box);}
if(box!==host)boxes.add(box);});host.querySelectorAll(FLOORED).forEach((box)=>boxes.add(box));let dirty=[...boxes];if(records&&records.length){const targets=new Set();for(const r of records)if(r.target)targets.add(r.target);dirty=dirty.filter((box)=>{for(const t of targets)if(box.contains(t)||t.contains(box))return true;return false;});}
if(!dirty.length)return;const page=scroller()||document.documentElement;const at=scrollTop(),tall=page.scrollHeight;dirty.forEach((box)=>{box.style.minHeight='';});const hs=dirty.map((box)=>box.getBoundingClientRect().height);dirty.forEach((box,i)=>{if(hs[i]>0){box.style.minHeight=hs[i]+'px';box.setAttribute('data-fs-floor','');}
else box.removeAttribute('data-fs-floor');});const landed=scrollTop();if(landed>=at)return;if(page.scrollHeight>=tall)writeOffset(at);else _clampedTo=landed;}
const SCROLL_IDLE=400;let _deferred=false;function deferMeasurement(){_deferred=true;}
let _movingUntil=0;let _lastOffset=null;let _sampling=false;let _ownWrite=null;function sawOwnWrite(y){if(_ownWrite===null)return true;if(Math.abs(y-_ownWrite)<1)return false;_ownWrite=null;return true;}
let _clampedTo=null;function sawClamp(){if(scrollTop()===_clampedTo)return true;_clampedTo=null;return false;}
function writeOffset(value){const sc=scroller();if(sc)sc.scrollTop=value;else window.scrollTo(0,value);_ownWrite=scrollTop();}
let _scroller=null,_scrollerAt=-1,_scrollerKey=null;function layoutKey(){const root=document.documentElement;return(root.getAttribute('data-layout')||'')+(root.hasAttribute('data-narrow')?'|narrow':'');}
function scroller(){const key=layoutKey();if(_scrollerAt===_resizeSeq&&_scrollerKey===key&&(_scroller===null||_scroller.isConnected))
return _scroller;const sc=document.getElementById('maincontent');const flow=sc?window.getComputedStyle(sc).overflowY:'';_scroller=(flow==='auto'||flow==='scroll')?sc:null;_scrollerAt=_resizeSeq;_scrollerKey=key;return _scroller;}
function scrollTop(){const sc=scroller();return sc?sc.scrollTop:window.scrollY;}
function docHeight(){return(scroller()||document.documentElement).scrollHeight;}
function scrolling(){return Date.now()<_movingUntil;}
function sampleMotion(){const y=scrollTop();if(y!==_lastOffset){const own=!sawOwnWrite(y);_lastOffset=y;if(!own)_movingUntil=Date.now()+SCROLL_IDLE;}
if(scrolling()){requestAnimationFrame(sampleMotion);return;}
_sampling=false;const floorsAbove=[..._deferredFloors].filter((b)=>b.isConnected&&b.getBoundingClientRect().bottom<=0).map((b)=>[b,parseFloat(b.style.minHeight)||0]);_deferredFloors.clear();const offsetBefore=scrollTop();holdFloor();let shrink=0;for(const[b,h]of floorsAbove)shrink+=h-(parseFloat(b.style.minHeight)||0);if(shrink>1)settleDeferredFloor(offsetBefore,shrink);rememberRest();if(_deferred){_deferred=false;run();}}
function noteMotion(){if(!sawOwnWrite(scrollTop()))return;_movingUntil=Date.now()+SCROLL_IDLE;if(_sampling)return;_sampling=true;requestAnimationFrame(sampleMotion);}
let _userUntil=0;function noteIntent(){_userUntil=Date.now()+SCROLL_IDLE;}
function noteUser(){noteIntent();noteMotion();}
const noteScroll=frame(noteMotion);(function watchMotion(){const opts={passive:true,capture:true};window.addEventListener('scroll',noteScroll,opts);for(const name of['wheel','touchmove'])
window.addEventListener(name,noteUser,opts);for(const name of['mousedown','keydown','touchstart'])
window.addEventListener(name,noteIntent,opts);})();function frame(fn){let pending=false;return()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;fn();});};}
const schedule=frame(run);let _resizeSeq=0;const _lastWidth=new WeakMap();function onResize(entries){let widthMoved=false;for(const e of entries){const w=Math.round(e.contentRect.width);if(_lastWidth.get(e.target)!==w){_lastWidth.set(e.target,w);widthMoved=true;}}
if(widthMoved){_resizeSeq++;schedule();}}
function watch(el){if(!_ro)_ro=new ResizeObserver(onResize);_ro.observe(el);}
const ENGINE_ANCHORS=CSS.supports('overflow-anchor','auto');let _rest=null;let _restAt=null,_restPage=null;const _deferredFloors=new Set();function pageStamp(){return document.body.getAttribute('data-page')||'';}
function forgetRest(){_rest=null;_restAt=null;_restPage=null;}
function rememberRest(force){if(scrolling()&&!force)return;if(ENGINE_ANCHORS&&scrollTop()<=0){_rest=null;_restAt=0;_restPage=pageStamp();return;}
const ref=anchorRef();_restAt=scrollTop();_restPage=pageStamp();_rest=ref?{el:ref.el,top:ref.top,at:_restAt,sec:ref.sec,secTop:ref.secTop,tall:ref.tall}:null;}
function anchorFor(){const at=scrollTop();const clamped=(_restAt!=null&&at<_restAt&&!scrolling()&&_restPage===pageStamp());if(!_rest||!_rest.el.isConnected){if(clamped)return{by:_restAt-at};if(_rest&&_rest.sec&&_rest.sec.isConnected&&at===_restAt)
return{el:_rest.sec,top:_rest.secTop,slack:0,tall:_rest.tall};return anchorRef();}
if(at!==_rest.at&&!clamped)return null;return{el:_rest.el,top:_rest.top,slack:Math.max(0,_rest.at-at),tall:_rest.tall};}
function anchorRef(){if(scrolling())return null;const host=document.getElementById('view');if(!host)return null;const box=host.getBoundingClientRect();const x=Math.round(box.left+(Math.min(box.width,window.innerWidth||box.width)/2));let y=1;let el=document.elementFromPoint(x,y);const chrome=el&&el.closest('[data-fs-chrome]');if(chrome)y=Math.max(1,Math.round(chrome.getBoundingClientRect().bottom)+1);const floor=Math.max(1,Math.round(window.innerHeight||800));const pick=(yy)=>{for(const cand of document.elementsFromPoint(x,yy))
if(cand!==host&&host.contains(cand))return cand;return null;};el=null;for(let step=0;step<5&&!el;step++)
el=pick(Math.min(floor-1,y+(Math.round(floor*0.12)*step)));if(!el)return null;const table=el.closest('.table.fs-dt');if(table){const up=table.parentElement;el=(up&&up!==host&&host.contains(up))?up:table;}
if(!el.getClientRects().length)return null;let keep=el.parentElement;while(keep&&keep!==host&&!keep.classList.contains('cbi-section')&&!keep.classList.contains('cbi-map')&&!keep.classList.contains('fs-ovl'))
keep=keep.parentElement;if(keep===host)keep=null;return{el,top:el.getBoundingClientRect().top,sec:keep,secTop:keep?keep.getBoundingClientRect().top:0,tall:docHeight()};}
let _anchorPending=null;function anchorEnabled(){try{return localStorage.getItem('fsAnchor')!=='off';}
catch(e){return true;}}
function settleDeferredFloor(offsetBefore,shrink){if(!anchorEnabled()||Date.now()<_userUntil)return;const seen=scrollTop();const gap=offsetBefore-shrink-seen;if(Math.abs(gap)<=16)return;writeOffset(seen+gap);if(_rest){_rest.top-=gap;if(_rest.sec)_rest.secTop-=gap;_rest.at=scrollTop();}
_restAt=scrollTop();}
function scheduleAnchor(ref){if(!ref)return;if(!anchorEnabled())return;if(_anchorPending)return;_anchorPending=ref;requestAnimationFrame(()=>{const pending=_anchorPending;_anchorPending=null;const wrote=applyAnchor(pending);rememberRest(wrote);});}
function applyAnchor(ref){if(scrolling()&&!sawClamp())return;const at=scrollTop();if(ref.by!=null){if(ref.by<1)return;writeOffset(at+ref.by);return true;}
if(at<=0)return;if(!ref.el.isConnected)return;const drift=ref.el.getBoundingClientRect().top-ref.top;if(Math.abs(drift)<1)return;const grew=Math.abs(docHeight()-ref.tall);if(Math.abs(drift)>Math.max(window.innerHeight||0,grew)+200+(ref.slack||0))return;writeOffset(at+drift);return true;}
function observeContent(){if(_mo)return;const hosts=[document.getElementById('view')||document.body,document.getElementById('modal_overlay')].filter(Boolean);const viewHost=hosts[0];_mo=new MutationObserver((records)=>{const ref=ENGINE_ANCHORS?null:anchorFor();const wasScrolling=scrolling();if(wasScrolling)
for(const m of records){const b=m.type==='childList'&&m.target.closest(FLOORED);if(b&&(parseFloat(b.style.minHeight)||0)>0)_deferredFloors.add(b);}
run(records);if(!wasScrolling)_deferredFloors.clear();let gone=0,came=0;for(const m of records)
if(m.target===viewHost){gone+=m.removedNodes.length;came+=m.addedNodes.length;}
if(gone&&came){forgetRest();return;}
scheduleAnchor(ref);});for(const host of hosts){_mo.observe(host,{childList:true,subtree:true});watch(host);}
const _moFlag=new MutationObserver(()=>run());_moFlag.observe(document.body,{attributes:true,attributeFilter:['class']});const _moTabs=new MutationObserver((records)=>records.some((r)=>r.oldValue!==r.target.getAttribute(r.attributeName)&&(r.attributeName!=='class'||r.target.dataset.field))&&run());for(const host of hosts)
_moTabs.observe(host,{attributes:true,attributeOldValue:true,attributeFilter:['data-tab-active','hidden','aria-expanded','class'],subtree:true});}
return baseclass.extend({add(fit){_fitters.push(fit);observeContent();try{fit();}
catch(e){console.error('fs-fit: a fitter threw on registration',e);}},scrolling,deferMeasurement,forgetRest,armGate,schedule,frame,touches(mutations,sel){for(const m of mutations)
for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.matches(sel)||n.querySelector(sel))return true;}
return false;},roomFor(el){const p=el&&el.parentElement;if(!p)return Infinity;const cs=getComputedStyle(p);return p.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);},overflows(el){const room=this.roomFor(el);const grown=el.getBoundingClientRect().width;return Math.max(el.scrollWidth,grown)>room+1;},inScroller(el){for(let p=el.parentElement;p&&p.id!=='view'&&p.id!=='modal_overlay';p=p.parentElement)
if((/(auto|scroll)/).test(window.getComputedStyle(p).overflowX))return true;return false;}});