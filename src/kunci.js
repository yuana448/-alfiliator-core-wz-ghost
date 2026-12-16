(function(){
'use strict';
var DEF='6b9e296382885cce780f155c44006eab', DEFM='WZ-MAST.3F60487D-9AA6C19330F062';
var TTL=45*60*1000, MAX=5, COOL=10*60*1000;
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
function norm(v){ return String(v||'').toUpperCase().replace(/[^A-Z0-9.\-]/g,'') }
function subtle(){ return !!(window.crypto && crypto.subtle) }
async function hmac(p){
  var k=await crypto.subtle.importKey('raw',enc(sec()),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',k,enc(p))).slice(0,14).toUpperCase();
}
async function make(days){
  var id=rnd(4), exp=Date.now()+Math.round(days)*864e5;
  var p='WZ-'+id+'.'+Math.floor(exp/1000).toString(36).toUpperCase();
  if(subtle()){
    try{ return p+'-H'+await hmac(p) }catch(e){}
  }
  return p+'-D'+dj(sec()+p);
}
async function verify(raw){
  var k=norm(raw);
  if(!k) return {ok:false,why:'Kunci kosong'};
  if(k===norm(master())) return {ok:true,id:'MAST',exp:0,master:true};
  var m=k.match(/^WZ-([A-Z0-9]{4})\.([A-Z0-9]+)-([HD])([A-F0-9]{14})$/);
  if(!m) return {ok:false,why:'Format kunci tidak dikenali'};
  var p='WZ-'+m[1]+'.'+m[2], want=m[4], got=null;
  if(m[3]==='H'){
    if(!subtle()) return {ok:false,why:'Perangkat ini tanpa WebCrypto, pakai kunci berawalan D'};
    try{ got=await hmac(p) }catch(e){ got=null }
    if(!got) return {ok:false,why:'HMAC gagal dihitung'};
  }else{
    got=dj(sec()+p);
  }
  if(got!==want) return {ok:false,why:'Tanda tangan tidak cocok'};
  var exp=parseInt(m[2],36)*1000;
  if(!(exp>Date.now())) return {ok:false,why:'Kunci kedaluwarsa'};
  return {ok:true,id:m[1],exp:exp};
}
function raw(){ try{ var s=JSON.parse(g('wz.sess','null')); return (s&&s.key)?s:null }catch(e){return null} }
function fp(){return [navigator.userAgent,navigator.language,screen.width+'x'+screen.height,
  screen.colorDepth,new Date().getTimezoneOffset(),navigator.hardwareConcurrency||0].join('|')}
function fpHash(){ return dj(fp()) }
function state(){
  var s=raw(); if(!s) return 'guest';
  if(s.exp<Date.now()||s.dev!==fpHash()){ rm('wz.sess'); return 'guest' }
  return 'owner';
}
async function check(){
  var s=raw(); if(!s) return false;
  if(s.exp<Date.now()||s.dev!==fpHash()){ rm('wz.sess'); return false }
  var v=await verify(s.key); if(!v.ok){ rm('wz.sess'); return false }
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
  st('wz.sess',JSON.stringify({key:norm(rawkey),id:v.id,exp:Date.now()+TTL,dev:fpHash(),at:Date.now()}));
  st('wz.att','{"n":0,"t":0}');
  log('Buka panel '+v.id);
  dispatchEvent(new Event('wzchange'));
  return {ok:true,id:v.id};
}
function lock(){ rm('wz.sess'); log('Kunci panel'); dispatchEvent(new Event('wzchange')) }
function left(){ var s=raw(); return s?Math.max(0,s.exp-Date.now()):0 }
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
function reset(){
  ['wz.secret','wz.master','wz.sess','wz.att'].forEach(rm);
  log('Reset kunci ke bawaan berkas');
  dispatchEvent(new Event('wzchange'));
}
async function rotate(){
  st('wz.secret',rnd(16).toLowerCase());
  st('wz.master','WZ-MAST.'+rnd(8)+'-'+rnd(14));
  rm('wz.sess');
  log('Rotasi kunci induk');
  dispatchEvent(new Event('wzchange'));
  return master();
}
function diag(){
  var s=raw();
  return {ada:true,subtle:subtle(),state:state(),sesi:!!s,
    sisa:s?Math.ceil((s.exp-Date.now())/60000):0,
    masterBawaan:norm(master())===norm(DEFM),
    devCocok:s? (s.dev===fpHash()) : null,
    audit:audit().length};
}
window.WZK={make:make,verify:verify,state:state,check:check,unlock:unlock,lock:lock,
  left:left,ghost:ghost,ghostSet:ghostSet,log:log,audit:audit,affOk:affOk,affMake:affMake,
  rotate:rotate,reset:reset,master:master,diag:diag,TTL:TTL,cooling:cooling};
})();