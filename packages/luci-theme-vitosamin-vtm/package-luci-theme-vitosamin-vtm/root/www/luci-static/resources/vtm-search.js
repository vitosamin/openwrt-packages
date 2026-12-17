'use strict';'require baseclass';'require rpc';'require fs-menutree as tree';'require fs-prefs as prefs';'require fs-router as router';const MAX_DEPTH=4;let _index=null;function childrenOf(node){const kids=node.children||{};const out=[];for(const name in kids){const c=kids[name];if(!c||!c.satisfied||!c.title)continue;out.push({name:name,node:c});}
return out;}
function walk(node,segs,trail,out,depth){childrenOf(node).forEach((entry)=>{const child=entry.node;if(depth===1&&entry.name==='logout')
return;const title=_(child.title);const csegs=segs.concat([entry.name]);out.push({segs:csegs,path:csegs.join('/'),title:title,trail:trail,depth:depth,t:title.toLowerCase(),p:trail.join(' ').toLowerCase(),n:csegs.slice(1).join(' ').toLowerCase()});if(depth<MAX_DEPTH)
walk(child,csegs,trail.concat([title]),out,depth+1);});}
function buildIndex(){const root=tree.tree();const out=[];childrenOf(root).forEach((mode)=>{walk(mode.node,[mode.name],[],out,1);});return out;}
function index(){if(!_index)_index=buildIndex();return _index;}
const HIT_NONE=99;function tokenScore(e,tok){if(e.t.startsWith(tok))return 0;if(e.t.includes(tok))return 1;if(e.n.includes(tok))return 2;if(e.p.includes(tok))return 3;return HIT_NONE;}
function search(q,limit){const toks=q.toLowerCase().split(/\s+/).filter(Boolean);if(!toks.length)return[];const hits=[];for(const e of index()){let sum=0;for(const tok of toks){const s=tokenScore(e,tok);if(s===HIT_NONE){sum=HIT_NONE;break;}
sum+=s;}
if(sum!==HIT_NONE)
hits.push({e:e,score:sum+(e.depth*0.1)});}
hits.sort((a,b)=>a.score-b.score);return hits.slice(0,limit).map((h)=>h.e);}
function recentEntries(){const byPath=new Map(index().map((e)=>[e.path,e]));return prefs.recentPaths().map((k)=>byPath.get(k)).filter(Boolean);}

const FAV_KEY='vtm-favorites';
const callRestartADG=rpc.declare({object:'adguardhome_vtm',method:'restart',expect:{'':{}}});
const callRestartSB=rpc.declare({object:'singbox_status',method:'restart_singbox',expect:{'':{}}});
function favList(){try{const a=JSON.parse(localStorage.getItem(FAV_KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return[];}}
function favSave(a){try{localStorage.setItem(FAV_KEY,JSON.stringify(a));}catch(e){}}
function currentPage(){return {segs:L.env.dispatchpath.slice(),title:(document.title||'').replace(/^OpenWrt \| /,'').trim()||L.env.dispatchpath.join('/')};}
function isFav(){const p=currentPage().segs.join('/');return favList().some(function(f){return (f.segs||[]).join('/')===p;});}
function toggleFav(){const cur=currentPage();let list=favList();const key=cur.segs.join('/');if(list.some(function(f){return (f.segs||[]).join('/')===key;}))list=list.filter(function(f){return (f.segs||[]).join('/')!==key;});else{if(!cur.segs.length)return;list.unshift(cur);}favSave(list);}
function actionList(){var out=[
 {type:'action',title:_('Restart sing-box'),kind:_('service'),confirm:_('Restart sing-box? Active connections will drop.'),run:function(){return callRestartSB().then(function(){setTimeout(function(){location.reload();},800);});}},
 {type:'action',title:_('Restart AdGuardHome'),kind:_('service'),confirm:_('Restart AdGuardHome? DNS will be briefly unavailable.'),run:function(){return callRestartADG().then(function(){setTimeout(function(){location.reload();},800);});}},
 {type:'action',title:_('Open AdGuardHome'),kind:_('open'),segs:['admin','services','adguardhome-vtm']},
 {type:'action',title:_('WireGuard status'),kind:_('open'),segs:['admin','status','wireguard']},
 {type:'action',title:_('Open VTM panel'),kind:_('open'),run:function(){window.open(location.protocol+'//'+location.hostname+':9091/','_blank','noopener');}},
 {type:'action',title:isFav()?_('Unpin current page'):_('Pin current page'),kind:_('favorite'),run:function(){toggleFav();}}
 ]; return out;}
const MAX_RESULTS=20;let _built=null;function build(){const SEARCH_PAGES=_('Search pages','footstrap');const btn=document.getElementById('fs-search-btn');const ID_SEARCH_LIST='fs-search-list';const ATTR_EXPANDED='aria-expanded';const input=E('input',{'type':'text','class':'fs-search-input','role':'combobox','aria-controls':ID_SEARCH_LIST,[ATTR_EXPANDED]:'true','aria-autocomplete':'list','aria-label':SEARCH_PAGES,'placeholder':_('Search pages…','footstrap'),'autocomplete':'off','autocapitalize':'off','spellcheck':'false'});const list=E('div',{'id':ID_SEARCH_LIST,'class':ID_SEARCH_LIST,'role':'listbox','aria-label':_('Pages','footstrap')});const note=E('div',{'class':'fs-search-note'});const ico=E('span',{'class':'fs-search-ico'});ico.appendChild(btn.querySelector('svg').cloneNode(true));const box=E('div',{'class':'fs-search-box'},[E('div',{'class':'fs-search-row'},[ico,input]),note,list]);const ov=E('div',{'id':'fs-search-ov','class':'fs-search-ov','data-fs-chrome':'','role':'dialog','aria-modal':'true','aria-label':SEARCH_PAGES,'hidden':''},[box]);document.body.appendChild(ov);let opts=[],ents=[],at=-1;let warmT=null;function warmActive(){if(warmT)window.clearTimeout(warmT);warmT=window.setTimeout(()=>{warmT=null;if(ents[at]&&ents[at].segs)router.prefetchSegs(ents[at].segs);},200);}
function setActive(i){if(!opts.length){at=-1;input.removeAttribute('aria-activedescendant');return;}
at=(i+opts.length)%opts.length;opts.forEach((o,n)=>{const on=(n===at);o.classList.toggle('active',on);o.setAttribute('aria-selected',on?'true':'false');});input.setAttribute('aria-activedescendant',opts[at].id);opts[at].scrollIntoView({block:'nearest'});warmActive();}
function render(q){
 var entries=q?search(q,MAX_RESULTS):[];
 var actions=actionList().filter(function(a){return !q||a.title.toLowerCase().indexOf(q.toLowerCase())>=0;});
 var favs=q?[]:favList().map(function(f){return {segs:f.segs,title:f.title,trail:[],type:'favorite'};});
 var recent=q?[]:recentEntries().map(function(e){return {segs:e.segs,title:e.title,trail:e.trail,type:'page'};});
 var items=favs.concat(actions,recent,entries.map(function(e){return {segs:e.segs,title:e.title,trail:e.trail,type:'page'};}));
 // page results and recent can overlap; keep order but drop duplicate pages
 var seen={}; items=items.filter(function(x){if(!x.segs)return true;var k=x.segs.join('/');if(seen[k])return false;seen[k]=true;return true;});
 ents=items.filter(function(x){return x.segs;});
 list.innerHTML='';
 opts=items.map(function(e,i){
  var lab=[]; if(e.type==='action') lab.push(E('b',{'class':'vtm-action-kind'},[e.kind])); lab.push(e.title); var label=E('span',{'class':'fs-search-opt-title'},lab);
  var path;
  if(e.segs) path=E('span',{'class':'fs-search-opt-path'},[e.trail&&e.trail.length?e.trail.join(' › '):'']);
  else path=E('span',{'class':'fs-search-opt-path'},[e.kind||'']);
  var a=E('a',{'class':'fs-search-opt'+(e.type==='action'?' vtm-search-action':''),'role':'option','id':'fs-search-opt-'+i,'aria-selected':'false',href:e.segs?L.url.apply(L,e.segs):'#'},[label,path]);
  a.addEventListener('click',function(ev){
   ev.preventDefault();
   if(e.type==='action'){ if(e.confirm&&!confirm(e.confirm))return; close(false); if(e.run){try{var p=e.run();if(p&&p.catch)p.catch(function(){});}catch(err){}} else if(e.segs) window.location.href=L.url.apply(L,e.segs); }
   else { close(false); if(e.segs) window.location.href=L.url.apply(L,e.segs); }
  });
  a.addEventListener('pointermove',function(){if(at!==i)setActive(i);});
  list.appendChild(a);return a;
 });
 note.textContent=opts.length?(q?'':(favs.length?_('Favorites and actions','footstrap'):_('Recently visited','footstrap'))):(q?_('No pages found','footstrap'):_('Start typing to find a page','footstrap'));
 note.hidden=!note.textContent;setActive(0);
}
function open(){if(!ov.hidden)return;ov.hidden=false;btn.setAttribute(ATTR_EXPANDED,'true');input.value='';render('');input.focus();}
function close(returnFocus=true){if(ov.hidden)return;ov.hidden=true;btn.setAttribute(ATTR_EXPANDED,'false');if(returnFocus)btn.focus();}
input.addEventListener('input',()=>render(input.value.trim()));ov.addEventListener('keydown',(ev)=>{switch(ev.key){case'Escape':ev.preventDefault();close();return;case'ArrowDown':ev.preventDefault();setActive(at+1);return;case'ArrowUp':ev.preventDefault();setActive(at-1);return;case'Home':if(!input.value){ev.preventDefault();setActive(0);}
return;case'End':if(!input.value){ev.preventDefault();setActive(opts.length-1);}
return;case'Enter':if(at<0||!opts[at])return;ev.preventDefault();opts[at].click();return;case'Tab':ev.preventDefault();input.focus();}});ov.addEventListener('click',(ev)=>{if(ev.target===ov)close();});router.onNavigate(()=>close(false));return{open,toggle:()=>(ov.hidden?open():close())};}
function palette(){if(!_built)_built=build();return _built;}
return baseclass.extend({open:()=>palette().open(),toggle:()=>palette().toggle()});