'use strict';'require baseclass';'require fs-fit as fit';const _mem=new Map();let _lsBroken=false;function storageBroken(){return _lsBroken;}
function lsGet(k){if(_mem.has(k))return _mem.get(k);try{return localStorage.getItem(k);}catch(e){_lsBroken=true;return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);_mem.delete(k);}catch(e){_lsBroken=true;_mem.set(k,String(v));}}
function lsDel(k){_mem.delete(k);try{localStorage.removeItem(k);}catch(e){_lsBroken=true;}}
function lsGetArr(k){try{const a=JSON.parse(lsGet(k)||'[]');return Array.isArray(a)?a:[];}catch(e){return[];}}
const RECENT_KEY='fs-recent';const RECENT_MAX=8;function recentPaths(){return lsGetArr(RECENT_KEY).filter((x)=>typeof x==='string').slice(0,RECENT_MAX);}
function sd(k){return(window.__fsSD||{})[k];}
function setSD(field,val){(window.__fsSD=window.__fsSD||{})[field]=val;}
function modeDefault(){const d=sd('darkmode');return(d==='dark'||d==='light')?d:'auto';}
function currentMode(){const s=lsGet('fs-darkmode');if(s==='true')return'dark';if(s==='false')return'light';if(s===null)return modeDefault();return'auto';}
function stampDark(root,dark){root.setAttribute('data-darkmode',dark?'true':'false');root.setAttribute('data-theme',dark?'dark':'light');root.setAttribute('data-bs-theme',dark?'dark':'light');}
const _mqDark=window.matchMedia('(prefers-color-scheme: dark)');function intendedDark(){const m=currentMode();return m==='dark'||(m==='auto'&&_mqDark.matches);}
function applyMode(val){const root=document.documentElement;if(val==='auto')lsSet('fs-darkmode','auto');else lsSet('fs-darkmode',val==='dark'?'true':'false');stampDark(root,intendedDark());}
function guardDarkStamp(){const root=document.documentElement;const check=()=>{const dark=intendedDark();if(root.getAttribute('data-darkmode')===(dark?'true':'false')&&root.getAttribute('data-theme')===(dark?'dark':'light')&&root.getAttribute('data-bs-theme')===(dark?'dark':'light'))return;stampDark(root,dark);};check();new MutationObserver(check).observe(root,{attributes:true,attributeFilter:['data-darkmode','data-theme','data-bs-theme']});}
function paintThemeColor(){const meta=document.querySelector('meta[name="theme-color"]');if(!meta)return;const bg=getComputedStyle(document.body).backgroundColor;if(bg&&bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent')meta.setAttribute('content',bg);}
function watchThemeColor(){paintThemeColor();new MutationObserver(fit.frame(paintThemeColor)).observe(document.documentElement,{attributes:true,attributeFilter:['style','class','data-darkmode','data-palette','data-wallpaper']});}
function currentLayout(){return document.documentElement.getAttribute('data-layout')==='top'?'top':'sidebar';}
function isTopLayout(){return currentLayout()==='top';}
function applyLayout(val){const layout=(val==='top')?'top':'sidebar';lsSet('fs-layout',layout);const root=document.documentElement;root.setAttribute('data-layout',layout);root.toggleAttribute('data-sb',layout==='sidebar'&&!root.hasAttribute('data-narrow'));fit.schedule();}
function autoCollapseDefault(){return sd('autocollapse')==='on';}
function currentAutoCollapse(){const s=lsGet('fs-menu-autocollapse');if(s==='true')return true;if(s==='false')return false;if(s===null)return autoCollapseDefault();return false;}
function applyAutoCollapse(val){const on=(val==='on');lsSet('fs-menu-autocollapse',on?'true':'false');document.dispatchEvent(new CustomEvent('fs-autocollapse',{detail:{on}}));}
function applyRail(on){const root=document.documentElement;if(on){root.setAttribute('data-rail','true');lsSet('fs-rail','true');}
else{root.removeAttribute('data-rail');lsDel('fs-rail');}}
function currentRail(){return document.documentElement.getAttribute('data-rail')==='true';}
return baseclass.extend({lsGet,lsSet,lsDel,lsGetArr,RECENT_KEY,RECENT_MAX,recentPaths,storageBroken,sd,setSD,currentMode,applyMode,modeDefault,guardDarkStamp,watchThemeColor,currentLayout,applyLayout,isTopLayout,currentAutoCollapse,applyAutoCollapse,autoCollapseDefault,currentRail,applyRail});