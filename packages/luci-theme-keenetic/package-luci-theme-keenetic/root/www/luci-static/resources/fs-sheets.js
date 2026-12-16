'use strict';'require baseclass';let _themeNames=null;const NAME_RE=/[.#][A-Za-z_][\w-]*/g;function maskStrings(text){let out='',q=null;for(let i=0;i<text.length;i++){const ch=text[i];if(q===null){out+=ch;if(ch==='"'||ch==='\'')q=ch;continue;}
if(ch==='\\'){out+=' ';if(i+1<text.length){out+=' ';i++;}
continue;}
out+=(ch===q)?ch:' ';if(ch===q)q=null;}
return out;}
const origText=new WeakMap();function themeNames(){if(_themeNames)return _themeNames;const names=new Set();const props=new Set();const walk=(rules)=>{for(const r of rules){if(r.selectorText)
(maskStrings(r.selectorText).match(NAME_RE)||[]).forEach((n)=>names.add(n));if(r.cssText)
(r.cssText.match(/--[A-Za-z_][\w-]*/g)||[]).forEach((p)=>props.add(p));if(r.cssRules)walk(r.cssRules);}};for(const ss of document.styleSheets){if(!ss.href||!(/\/cascade\.css/).test(ss.href))continue;try{walk(ss.cssRules);}catch(e){return null;}}
_themeNames=names.size?{names,props}:null;return _themeNames;}
function selectorParts(text){const scan=maskStrings(text);const out=[];let depth=0,start=0;for(let i=0;i<scan.length;i++){const ch=scan[i];if(ch==='(')depth++;else if(ch===')')depth--;else if(ch===','&&depth===0){out.push(text.slice(start,i).trim());start=i+1;}}
out.push(text.slice(start).trim());return out.filter(Boolean);}
function stripPseudoArgs(part){const scan=maskStrings(part);let out='',depth=0;for(let i=0;i<scan.length;i++){const ch=scan[i];if(ch==='('){depth++;if(depth===1){out+=' ';continue;}}
if(ch===')'){depth--;continue;}
if(!depth)out+=ch;}
return out;}
function pinnedToApp(part,names){return(stripPseudoArgs(part).match(NAME_RE)||[]).some((n)=>!names.has(n));}
function inertDeclarations(rule,props){const st=rule.style;if(!st||!st.length)return false;for(let i=0;i<st.length;i++){const p=st.item(i);if(p.slice(0,2)!=='--')return false;if(props.has(p))return false;}
return true;}
function invasiveSheet(el,universe){const sheet=el.sheet;if(!sheet)return true;const{names,props}=universe;let invasive=false;const walk=(rules)=>{for(const r of rules){if(invasive)return;if(r.selectorText){for(const p of selectorParts(r.selectorText)){if(pinnedToApp(p,names))continue;if(inertDeclarations(r,props))continue;invasive=true;return;}}
if(r.cssRules)walk(r.cssRules);if(r.styleSheet){let imported;try{imported=r.styleSheet.cssRules;}catch(e){invasive=true;return;}
if(imported)walk(imported);}}};try{walk(sheet.cssRules);}catch(e){return true;}
return invasive;}
const VIEW_SHEETS='style:not([data-fs-shell]), link[rel~="stylesheet"]:not([data-fs-shell])';function outlivesPage(el){return!el.closest('#view');}
function documentCarries(path){const want=L.resource(String(path));for(const link of document.querySelectorAll('link[rel~="stylesheet"][href]')){if(!outlivesPage(link))
continue;if((link.getAttribute('href')||'').split('?')[0]===want)
return true;}
return false;}
function documentPoisoned(){const names=themeNames();return Array.from(document.querySelectorAll(VIEW_SHEETS)).some((el)=>outlivesPage(el)&&(!names||(!_owner.has(el)&&!_silenced.has(el)&&invasiveSheet(el,names))));}
const CHROME_FENCE=':where(:not([data-fs-chrome],[data-fs-chrome] *))';function fenceSelector(part){const i=maskStrings(part).indexOf('::');return i<0?part+CHROME_FENCE:part.slice(0,i)+CHROME_FENCE+part.slice(i);}
function fenceRules(rules,names){for(const r of rules){if(r.selectorText){const parts=selectorParts(r.selectorText);if(parts.some((p)=>!pinnedToApp(p,names))){try{r.selectorText=parts.map((p)=>(pinnedToApp(p,names)?p:fenceSelector(p))).join(', ');}catch(e){}}}
if(r.cssRules)fenceRules(r.cssRules,names);if(r.styleSheet){try{fenceRules(r.styleSheet.cssRules,names);}catch(e){}}}}
function fenceImported(styleEl,names){const fence=()=>{let ready;try{ready=!!styleEl.sheet.cssRules[0].styleSheet.cssRules;}catch(e){ready=false;}
if(ready)fenceRules(styleEl.sheet.cssRules,names);return ready;};if(fence())return;styleEl.addEventListener('load',()=>{if(!fence()){console.error('footstrap: the re-hosted @import loaded but could not be read — the sheet '
+'stays unfenced and may repaint the chrome on this page.',styleEl);}},{once:true});}
const serializeRules=(rules)=>Array.from(rules,(r)=>r.cssText).join('\n');let _probe=null;function textIsSheet(el,live){try{if(!_probe)_probe=new CSSStyleSheet();_probe.replaceSync(el.textContent);return serializeRules(_probe.cssRules)===serializeRules(live);}catch(e){return false;}}
const _silenced=new WeakSet();function silence(el){_silenced.add(el);setEnabled(el,false);}
const _owner=new WeakMap();const APP_DEPTH=3;let _curKey=null;function appKey(segs){return(segs||[]).slice(0,APP_DEPTH).join('/');}
let _ownerHint=null;let _ownerGen=-1;function attributeTo(segs,gen){if(segs==null&&gen!==_ownerGen)return;_ownerHint=(segs==null)?null:appKey(segs);_ownerGen=(segs==null)?-1:gen;}
function ownerKey(){return(_ownerHint!==null)?_ownerHint:currentKey();}
function currentKey(){if(_curKey!==null)return _curKey;return appKey(L.env.dispatchpath);}
function setEnabled(el,on){el.disabled=!on;if(el.sheet)el.sheet.disabled=!on;else if(!on)el.addEventListener('load',()=>{if(el.sheet)el.sheet.disabled=true;},{once:true});}
function scopeToCurrentPage(segs,keep){if(segs)_curKey=appKey(segs);const key=currentKey();const spared=(keep&&keep.length)?appKey(keep):null;document.querySelectorAll(VIEW_SHEETS).forEach((el)=>{if(!outlivesPage(el)||!_owner.has(el))return;const owner=_owner.get(el);if(spared!==null&&owner===spared&&owner!==key)return;setEnabled(el,owner===key);});}
function claimOwner(el){const key=ownerKey();_owner.set(el,key);if(outlivesPage(el))setEnabled(el,key===currentKey());}
function rehostIntoThemeLayer(el,universe){if(el.tagName==='LINK'){if((/\balternate\b/i).test(el.rel)||el.hasAttribute('disabled')){enableWatch().observe(el,{attributes:true,attributeFilter:['disabled','rel']});return;}
const s=document.createElement('style');s.dataset.fsLayered='1';s.textContent='@import url("'+el.href.replace(/["\\]/g,'\\$&')+'") layer(theme)'
+(el.media?' '+el.media:'')+';';el.dataset.fsLayered='1';el.after(s);silence(el);claimOwner(s);fenceImported(s,universe.names);return;}
const rules=el.sheet&&el.sheet.cssRules;if(!rules||!rules.length)return;el.dataset.fsLayered='1';if(textIsSheet(el,rules)){origText.set(el,el.textContent);el.textContent='@layer theme {\n'+el.textContent+'\n}';}
if(el.sheet)fenceRules(el.sheet.cssRules,universe.names);claimOwner(el);}
function rehostInvasiveSheets(){const universe=themeNames();if(!universe)return;document.querySelectorAll(VIEW_SHEETS).forEach((el)=>{if(el.dataset.fsLayered)return;let rules=null;try{rules=el.sheet&&el.sheet.cssRules;}catch(e){}
if(rules&&!rules.length&&!el.__fsRecheck){el.__fsRecheck=true;window.setTimeout(()=>{let now;try{now=el.isConnected&&el.sheet&&el.sheet.cssRules;}catch(e){return;}
if(now&&now.length)rehostInvasiveSheets();},2000);}
if(invasiveSheet(el,universe))rehostIntoThemeLayer(el,universe);});}
function sheetKey(el){if(el.tagName==='LINK')return'LINK|'+el.href;const t=origText.get(el);if(t!==undefined)return'STYLE|'+t;const rules=el.sheet&&el.sheet.cssRules;if(!rules||!rules.length)return null;return'STYLE|'+serializeRules(rules);}
function dedupeViewSheets(){const seen=new Set();document.querySelectorAll(VIEW_SHEETS).forEach((el)=>{if(!outlivesPage(el))return;const key=sheetKey(el);if(key===null)return;const k=(_owner.get(el)||'')+'\n'+key;if(seen.has(k))el.remove();else seen.add(k);});}
const LAYER_ORDER='@layer tokens, base, theme, page;';let _layerStmt=null;function reassertLayerOrder(){const own=[...document.querySelectorAll('link[rel~="stylesheet"]')].find((l)=>(/\/cascade\.css/).test(l.href||''));if(!own)return;const anchor=_layerStmt&&_layerStmt.isConnected?_layerStmt:own;const ahead=[...document.querySelectorAll('style, link[rel~="stylesheet"]')].some((el)=>el!==anchor&&el!==own&&(anchor.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_PRECEDING));if(!ahead)return;if(_layerStmt)_layerStmt.remove();_layerStmt=document.createElement('style');_layerStmt.textContent=LAYER_ORDER;const first=document.querySelector('style, link[rel~="stylesheet"]');first.parentNode.insertBefore(_layerStmt,first);}
function sweepViewSheets(){rehostInvasiveSheets();dedupeViewSheets();reassertLayerOrder();}
let _enableWatch=null;function enableWatch(){return _enableWatch||(_enableWatch=new MutationObserver(sweepViewSheets));}
function watchViewSheets(){sweepViewSheets();const mo=new MutationObserver((muts)=>{for(const m of muts)
for(const n of m.addedNodes)
if(n.nodeName==='STYLE'||n.nodeName==='LINK'){if(n===_layerStmt)continue;sweepViewSheets();return;}});mo.observe(document.head,{childList:true});mo.observe(document.body,{childList:true});}
return baseclass.extend({attributeTo,documentCarries,documentPoisoned,scopeToCurrentPage,watchViewSheets,});