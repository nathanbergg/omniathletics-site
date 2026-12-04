/* Omni portal service worker: keeps the app shell available, always fetches fresh data */
var C='omni-portal-v2',SHELL=['/portal/','/assets/omni-app.css','/assets/omni-app.js?v=2','/assets/logo.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(SHELL)}));self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('omni-portal-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}));self.clients.claim()});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(function(r){
    if(r.ok){var cp=r.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(e.request,cp)}))}
    return r;
  }).catch(async function(){
    var cache=await caches.open(C);
    var hit=await cache.match(e.request);
    if(!hit&&e.request.mode==='navigate'&&u.pathname==='/portal/')hit=await cache.match('/portal/');
    return hit||Response.error();
  }))});
