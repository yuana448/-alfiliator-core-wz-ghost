var C='wz-v6';
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){
    return c.addAll(['./','index.html','apps.html','pricing.html','security.html','device.html','radar.html','pdp.html','tools.html','komunitas.html','diskusi.html','ai.html','contact.html','about.html','faq.html','terms.html','privacy.html','offline.html']);
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(
    fetch(e.request).then(function(r){
      var cp=r.clone();
      caches.open(C).then(function(c){c.put(e.request,cp)});
      return r;
    }).catch(function(){
      return caches.match(e.request).then(function(m){return m||caches.match('offline.html')});
    })
  );
});
