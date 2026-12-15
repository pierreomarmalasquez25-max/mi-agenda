const C='mi-agenda-v52',AVC='agenda-avisos';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','badge.png','aviso-alta.png','aviso-baja.png','aviso-cafe.png','aviso-corazones.png','aviso-dinero.png','aviso-flores.png','aviso-mar.png','aviso-media.png','aviso-noche.png','aviso-pastel.png','aviso-reloj.png','aviso-salud.png','aviso-trabajo.png','aviso-urgente.png','aviso.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==AVC).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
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

/* Avisos con la app cerrada: Android despierta este código de vez en cuando (sincronización periódica)
   y muestra las alertas que tocan pronto, leyendo la copia que guarda la app en este dispositivo. */
async function avisos(){
 const c=await caches.open(AVC),r=await c.match('avisos.json');if(!r)return;
 const L=await r.json(),vr=await c.match('vistos.json'),vistos=vr?await vr.json():[],now=Date.now(),H=12*3600000;let n=0;
 for(const a of L){
  if(vistos.includes(a.tag))continue;
  if(a.day){const d0=new Date(a.start);d0.setHours(0,0,0,0);if(now<d0.getTime()||now>=d0.getTime()+864e5)continue}  // pagos: solo el mismo día
  else if(a.start<now-30*60000||a.at>now+H)continue;
  await self.registration.showNotification(a.title,{body:a.body,icon:'icon-192.png',badge:'badge.png',image:a.image,vibrate:a.vib,silent:a.silent,requireInteraction:a.req,tag:a.tag,data:{tag:a.tag}});
  vistos.push(a.tag);n++;
 }
 if(n)await c.put('vistos.json',new Response(JSON.stringify(vistos.slice(-300)),{headers:{'content-type':'application/json'}}));
}
self.addEventListener('periodicsync',e=>{if(e.tag==='avisos')e.waitUntil(avisos())});
self.addEventListener('message',e=>{if(e.data==='avisos')e.waitUntil(avisos())});
