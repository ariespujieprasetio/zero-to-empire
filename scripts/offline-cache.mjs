import fs from "node:fs";
import path from "node:path";
// Runs from apps/frontend after Vite build. Only static, same-origin game assets are cached.
const root = path.resolve("dist");
function files(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? files(path.join(dir, entry.name))
        : [path.join(dir, entry.name)],
    );
}
const assets = [
  "/",
  ...files(root)
    .filter((p) => !p.endsWith(".map") && !p.endsWith("sw.js"))
    .map((p) => "/" + path.relative(root, p).replaceAll("\\", "/")),
];
const cache = `zte-static-${Date.now()}`;
fs.writeFileSync(
  path.join(root, "sw.js"),
  `
const CACHE=${JSON.stringify(cache)};
const ASSETS=${JSON.stringify(assets)};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('zte-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!ASSETS.includes(url.pathname)||url.search)return;
 // Static assets only: preview/CDN Vary: Origin must not make precached modules miss on reload.
 event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request,{ignoreVary:true})).then(cached=>cached||fetch(event.request)));
});
`,
);
