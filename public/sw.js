const version='nx-'+'319e9f022c66925e'
const files=["/","/chart.js","/fallback.svg","/feasibility.js","/finance.js","/icon-192.png","/icon-512.png","/icons.js","/index.html","/inter-latin-400-normal.woff2","/inter-latin-500-normal.woff2","/inter-latin-600-normal.woff2","/inter-latin-700-normal.woff2","/inter-latin-800-normal.woff2","/inter-latin-900-normal.woff2","/jetbrains-mono-latin-400-normal.woff2","/jetbrains-mono-latin-500-normal.woff2","/jetbrains-mono-latin-600-normal.woff2","/jetbrains-mono-latin-700-normal.woff2","/journey.css","/journey.js","/manifest.webmanifest","/private.js","/roles.js","/source-registry.js","/ui.css","/ward.html"]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nx-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin||!files.includes(u.pathname))return
 e.respondWith(caches.open(version).then(async c=>(await c.match(u.pathname))||fetch(e.request)))
})
