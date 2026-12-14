const C='mi-agenda-v36';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','badge.png','aviso-alta.png','aviso-baja.png','aviso-bl.png','aviso-blabrazo.png','aviso-blcafe.png','aviso-blcarta.png','aviso-blcerezo.png','aviso-blestudio.png','aviso-blfuegos.png','aviso-blgatito.png','aviso-bllluvia.png','aviso-blluna.png','aviso-blselfie.png','aviso-cafe.png','aviso-corazones.png','aviso-dinero.png','aviso-flores.png','aviso-mar.png','aviso-media.png','aviso-noche.png','aviso-pastel.png','aviso-reloj.png','aviso-salud.png','aviso-trabajo.png','aviso-urgente.png','aviso.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const FONT=/fonts\.(googleapis|gstatic)\.com$/;
const put=(req,res)=>{if((res.ok&&(res.type==='basic'||res.type==='cors'))||(res.type==='opaque'&&FONT.test(new URL(req.url).hostname))){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 const fresh=r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')||u.pathname.endsWith('.webmanifest');
 if(fresh){ // primero internet (para recibir siempre la última versión), si no hay conexión usa la copia guardada
  e.respondWith(fetch(r,{cache:'no-store'}).then(res=>put(r,res)).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
  return;
 }
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(cs=>cs.length?cs[0].focus():self.clients.openWindow('./')))});
