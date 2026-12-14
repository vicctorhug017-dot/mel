/* MEL service worker — offline-first */
const V='mel-ac7e5c824f',CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'],AUDIO='mel-audio';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==AUDIO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
/* fontes: embutidas no index.html desde 07/12/2026 (sem Google Fonts); o cache antigo "mel-fonts" é apagado na ativação */
if(u.origin!==location.origin)return;
/* áudios: baixados só quando tocados, guardados num cache próprio que sobrevive às atualizações do app */
if(u.pathname.indexOf('/assets/audio/')>=0){if(/manifest\.json$/.test(u.pathname)){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(AUDIO).then(c=>c.put(r,cp));return res}).catch(()=>caches.open(AUDIO).then(c=>c.match(r))));return}
e.respondWith(caches.open(AUDIO).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
/* abrir o app: sempre pergunta ao servidor se o index mudou (cache:'no-cache' = revalida; no GitHub Pages o cache HTTP guarda 10 min) */
/* grava só se o cache desta versão ainda existe: um service worker antigo, já substituído, não recria o cache apagado */
if(r.mode==='navigate'){e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{/* 14/12 (segurança P1-b): só guarda o app de verdade; uma página 404/5xx ou outro endereço não substitui o index offline */const sc=new URL(self.registration.scope).pathname,pn=new URL(res.url||r.url).pathname;if(!res.ok||(pn!==sc&&pn!==sc+'index.html'))return res;const cp=res.clone();caches.has(V).then(h=>h&&caches.open(V).then(c=>c.put('./index.html',cp)));return res}).catch(()=>caches.open(V).then(c=>c.match('./index.html')).then(hit=>hit||caches.match('./index.html'))));return}
e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))});
