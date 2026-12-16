(function(){
'use strict';
var DEF='d7a341534e4ef9177ca8de9e4bdfaff4', DEFM='WZ-MAST.5E11CC3E-1D3A813533D280';
var TTL=45*60*1000, MAX=5, COOL=10*60*1000, MAXDEV=2;
function LS(){ return window.__realLS||localStorage }
function g(k,d){try{return LS().getItem(k)||d}catch(e){return d}}
function st(k,v){try{LS().setItem(k,v)}catch(e){}}
function rm(k){try{LS().removeItem(k)}catch(e){}}
function sec(){ return g('wz.secret',DEF) }
function master(){ return g('wz.master',DEFM) }
function enc(s){return new TextEncoder().encode(s)}
function hex(b){var u=new Uint8Array(b),o='';for(var i=0;i<u.length;i++)o+=('0'+u[i].toString(16)).slice(-2);return o}
function rnd(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return hex(a).slice(0,n).toUpperCase()}
function dj(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return ('00000000'+h.toString(16)).slice(-8).toUpperCase()}
function same(a,b){ if(a.length!==b.length) return false; var r=0; for(var i=0;i<a.length;i++) r|=a.charCodeAt(i)^b.charCodeAt(i); return r===0 }
function norm(v){ return String(v||'').toUpperCase().replace(/[^A-Z0-9.\-]/g,'') }
function subtle(){ return !!(window.crypto && crypto.subtle) }
async function hmac(p){
  var k=await crypto.subtle.importKey('raw',enc(sec()),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',k,enc(p))).slice(0,14).toUpperCase();
}
function chk(p,sg){ return dj(p+sg).slice(0,2) }
async function make(days,scope){
  var id=rnd(4), exp=Date.now()+Math.round(days)*864e5;
  var p='WZ-'+id+'.'+Math.floor(exp/1000).toString(36).toUpperCase()+'.'+(scope||'P');
  var useH=subtle(), sg;
  try{ sg=useH?await hmac(p):dj(sec()+p) }catch(e){ useH=false; sg=dj(sec()+p) }
  return p+'-'+(useH?'H':'D')+sg+chk(p,sg);
}
async function verify(raw){
  var k=norm(raw);
  if(!k) return {ok:false,why:'Kunci kosong'};
  if(same(k,norm(master()))) return {ok:true,id:'MAST',exp:0,scope:'P',master:true};
  var m=k.match(/^WZ-([A-Z0-9]{4})\.([A-Z0-9]+)\.([PT])-([HD])([A-F0-9]{14})([A-F0-9]{2})$/);
  if(!m) return {ok:false,why:'Format tidak dikenali'};
  var p='WZ-'+m[1]+'.'+m[2]+'.'+m[3], want=m[5];
  if(chk(p,want)!==m[6]) return {ok:false,why:'Kode periksa salah (kunci terpotong?)'};
  var got=null;
  if(m[4]==='H'){ if(!subtle()) return {ok:false,why:'Tanpa WebCrypto, pakai kunci -D'}; try{ got=await hmac(p) }catch(e){} }
  else got=dj(sec()+p);
  if(!got||!same(got,want)) return {ok:false,why:'Tanda tangan tidak cocok'};
  var exp=parseInt(m[2],36)*1000;
  if(!(exp>Date.now())) return {ok:false,why:'Kunci kedaluwarsa'};
  if(revoked(m[1])) return {ok:false,why:'Kunci dicabut'};
  return {ok:true,id:m[1],exp:exp,scope:m[3]};
}
function revoked(id){ try{ return JSON.parse(g('wz.rev','[]')).indexOf(id)>=0 }catch(e){ return false } }
function revoke(id){ try{ var a=JSON.parse(g('wz.rev','[]')); if(a.indexOf(id)<0){a.push(id); st('wz.rev',JSON.stringify(a))} }catch(e){} }
function fp(){return [navigator.userAgent,navigator.language,screen.width+'x'+screen.height,
  screen.colorDepth,new Date().getTimezoneOffset(),navigator.hardwareConcurrency||0].join('|')}
function fpHash(){ return dj(fp()) }
function devs(){ try{ return JSON.parse(g('wz.devs','{}')) }catch(e){ return {} } }
async function tok(id,exp,scope){
  var p=id+'|'+exp+'|'+scope+'|'+fpHash();
  var sg; try{ sg=subtle()?await hmac('T'+p):dj(sec()+'T'+p) }catch(e){ sg=dj(sec()+'T'+p) }
  return p+'|'+sg;
}
function tokOk(t){
  var a=String(t||'').split('|');
  if(a.length!==5) return null;
  var p=a.slice(0,4).join('|'), sg=a[4];
  if(dj(sec()+'T'+p)!==sg) return null;
  var exp=+a[1];
  if(!(exp>Date.now())) return null;
  if(a[3]!==fpHash()) return null;
  if(revoked(a[0])) return null;
  return {id:a[0],exp:exp,scope:a[2]};
}
function sess(){ return tokOk(g('wz.sess','')) }
function state(){
  var s=sess(); if(!s){ if(g('wz.sess','')) rm('wz.sess'); return 'guest' }
  return 'owner';
}
async function check(){
  var s=sess(); if(!s){ rm('wz.sess'); return false }
  var v=await verify(s.id==='MAST'?master():g('wz.key',''));
  if(!v.ok){ rm('wz.sess'); return false }
  return true;
}
function att(){ try{return JSON.parse(g('wz.att','{"n":0,"t":0}'))}catch(e){return {n:0,t:0}} }
function cooling(){ var a=att(); return (a.n>=MAX&&Date.now()-a.t<COOL)?Math.ceil((COOL-(Date.now()-a.t))/60000):0 }
async function unlock(rawkey){
  var c=cooling(); if(c) return {ok:false,why:'Tunggu '+c+' menit'};
  var v=await verify(rawkey);
  if(!v.ok){
    var a=att(); if(a.n>=MAX||Date.now()-a.t>COOL) a={n:0,t:0};
    a.n++; a.t=Date.now(); st('wz.att',JSON.stringify(a));
    return {ok:false,why:v.why+' ('+a.n+'/'+MAX+')'};
  }
  var d=devs(), list=d[v.id]||[];
  if(list.indexOf(fpHash())<0){
    if(list.length>=MAXDEV && v.id!=='MAST') return {ok:false,why:'Kunci sudah dipakai di '+MAXDEV+' perangkat'};
    list.push(fpHash()); d[v.id]=list; st('wz.devs',JSON.stringify(d));
  }
  var exp=Date.now()+TTL;
  st('wz.sess',await tok(v.id,exp,v.scope));
  st('wz.key',norm(rawkey));
  st('wz.att','{"n":0,"t":0}');
  log('Buka panel '+v.id);
  dispatchEvent(new Event('wzchange'));
  return {ok:true,id:v.id,scope:v.scope};
}
function lock(){ rm('wz.sess'); log('Kunci panel'); dispatchEvent(new Event('wzchange')) }
function left(){ var s=sess(); return s?Math.max(0,s.exp-Date.now()):0 }
function ghost(){ return g('wz.ghost','0')==='1' }
function ghostSet(on){ st('wz.ghost',on?'1':'0') }
function log(m){ try{ var a=JSON.parse(g('wz.audit','[]')); a.unshift({t:Date.now(),m:m}); st('wz.audit',JSON.stringify(a.slice(0,200))) }catch(e){} }
function audit(){ try{return JSON.parse(g('wz.audit','[]'))}catch(e){return []} }
function affOk(code){
  var k=norm(code).replace(/^WZ-?AFF-?/,'');
  var m=k.match(/^([A-Z0-9]{4})-([A-F0-9]{4})$/);
  return !!m && dj('AFF'+m[1]).slice(0,4)===m[2];
}
function affMake(){ var c=rnd(4); return 'WZ-AFF-'+c+'-'+dj('AFF'+c).slice(0,4) }
function sidik(){ return dj(sec()).slice(0,8) }
function reset(){ ['wz.secret','wz.master','wz.sess','wz.key','wz.att','wz.rev','wz.devs'].forEach(rm); log('Reset kunci'); dispatchEvent(new Event('wzchange')) }
async function rotate(){
  st('wz.secret',rnd(16).toLowerCase());
  st('wz.master','WZ-MAST.'+rnd(8)+'-'+rnd(14));
  ['wz.sess','wz.key','wz.rev','wz.devs'].forEach(rm);
  log('Rotasi kunci induk');
  dispatchEvent(new Event('wzchange'));
  return master();
}
function diag(){ var s=sess(); return {ada:true,subtle:subtle(),state:state(),sesi:!!s,
  sisa:s?Math.ceil((s.exp-Date.now())/60000):0, masterBawaan:norm(master())===norm(DEFM),
  devCocok:!!s, sidik:sidik(), cabut:(function(){try{return JSON.parse(g('wz.rev','[]')).length}catch(e){return 0}})()}; }
window.WZK={make:make,verify:verify,state:state,check:check,unlock:unlock,lock:lock,left:left,
  ghost:ghost,ghostSet:ghostSet,log:log,audit:audit,affOk:affOk,affMake:affMake,rotate:rotate,
  reset:reset,master:master,sidik:sidik,diag:diag,revoke:revoke,revoked:revoked,TTL:TTL,cooling:cooling};
})();