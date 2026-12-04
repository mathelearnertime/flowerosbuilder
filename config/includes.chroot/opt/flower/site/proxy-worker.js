// FL0W3R proxy server as a Cloudflare Worker (generated from the app's proxy.server.ts).
// Deploy: Cloudflare dashboard > Workers & Pages > Create > Worker > paste this file > Deploy.
// Then put the worker's address (https://<name>.<you>.workers.dev) in the browser's settings.

function youtubeId(url) {
    try {
        const u = new URL(url);
        const h = u.hostname.replace(/^(www|m|music)\./, "");
        if (h === "youtu.be")
            return u.pathname.slice(1).split("/")[0] || null;
        if (h !== "youtube.com")
            return null;
        if (u.pathname === "/watch")
            return u.searchParams.get("v");
        const m = /^\/(shorts|live|embed)\/([\w-]{6,})/.exec(u.pathname);
        return m?.[2] ?? null;
    }
    catch {
        return null;
    }
}

// Server-side page loader: fetches a site on the visitor's behalf and returns it in a form
// that can be shown inside the app (frame-blocking and CSP headers removed, links rewritten).
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const ROUTE = "/api/p/";
/** Path-style proxy address (/api/p/https/host/path?q) so relative links, scripts and modules resolve on their own. */
function toProxyPath(abs) {
    const u = new URL(abs);
    return `${ROUTE}${u.protocol.replace(":", "")}/${u.host}${u.pathname}${u.search}`;
}
/** Reverses toProxyPath for an incoming request URL. */
function fromProxyPath(reqUrl) {
    const rest = reqUrl.pathname.startsWith(ROUTE) ? reqUrl.pathname.slice(ROUTE.length) : "";
    const m = /^(https?)\/([^/]+)(\/.*)?$/.exec(rest);
    if (!m)
        return null;
    return `${m[1]}://${m[2]}${m[3] ?? "/"}${reqUrl.search}`;
}
function isBlockedHost(host, selfHost) {
    const h = host.toLowerCase().replace(/\.$/, "");
    if (!h || h === selfHost.toLowerCase())
        return true;
    if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal"))
        return true;
    if (h.includes(":") || h.startsWith("["))
        return true; // IPv6 literals
    const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
    if (m) {
        const [a, b] = [Number(m[1]), Number(m[2])];
        if (a === 10 || a === 127 || a === 0 || a >= 224)
            return true;
        if (a === 169 && b === 254)
            return true;
        if (a === 172 && b >= 16 && b <= 31)
            return true;
        if (a === 192 && b === 168)
            return true;
        if (a === 100 && b >= 64 && b <= 127)
            return true;
    }
    if (/^\d+$/.test(h) || /^0x[0-9a-f]+$/i.test(h))
        return true; // numeric host tricks
    return false;
}
function parseTarget(raw, selfHost) {
    if (!raw)
        return null;
    let u;
    try {
        u = new URL(raw);
    }
    catch {
        return null;
    }
    if (u.protocol !== "http:" && u.protocol !== "https:")
        return null;
    if (isBlockedHost(u.hostname, selfHost))
        return null;
    return u;
}
const YT_EMBED = /^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//i;
const proxied = (abs) => toProxyPath(abs);
function rewriteRef(ref, base) {
    const r = ref.trim();
    if (!r || r.startsWith("#") || /^(javascript|data|mailto|tel|blob|about):/i.test(r))
        return ref;
    try {
        const abs = new URL(r, base);
        if (abs.protocol !== "http:" && abs.protocol !== "https:")
            return ref;
        if (YT_EMBED.test(abs.href))
            return abs.href; // YouTube's own player plays inside frames; the loader can't stream it
        return proxied(abs.href);
    }
    catch {
        return ref;
    }
}
function rewriteCss(css, base) {
    return css
        .replace(/url\(\s*(["']?)([^)"']+)\1\s*\)/gi, (_m, q, u) => `url(${q}${rewriteRef(u, base)}${q})`)
        .replace(/@import\s+(["'])([^"']+)\1/gi, (_m, q, u) => `@import ${q}${rewriteRef(u, base)}${q}`);
}
function injected(base) {
    const real = JSON.stringify(base.href);
    return `<script>(function(){var REAL=${real},R="${ROUTE}",P=parent;
function ok(u){return u&&!/^(javascript|data|mailto|tel|blob|about|#)/i.test(u)}
function px(u){try{u=String(u);if(!ok(u)||u.indexOf(R)===0||u.indexOf(location.origin+R)===0)return u;var a=new URL(u,REAL);if(a.origin===location.origin){a=new URL(a.pathname+a.search+a.hash,REAL)}if(/^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//i.test(a.href))return a.href;if(!/^https?:$/.test(a.protocol))return u;return R+a.protocol.replace(":","")+"/"+a.host+a.pathname+a.search+a.hash}catch(e){return u}}
try{navigator.serviceWorker&&Object.defineProperty(navigator,"serviceWorker",{get:function(){return undefined}})}catch(e){}
if(window.Worker){var W=window.Worker;window.Worker=function(u,o){return new W(px(u),o)};window.Worker.prototype=W.prototype}
if(navigator.sendBeacon){var sb=navigator.sendBeacon.bind(navigator);navigator.sendBeacon=function(u,d){return sb(px(u),d)}}
if(window.EventSource){var ES=window.EventSource;window.EventSource=function(u,o){return new ES(px(u),o)};window.EventSource.prototype=ES.prototype}
function say(t,x){try{P.postMessage(Object.assign({type:t,url:REAL},x||{}),"*")}catch(e){}}
var f=window.fetch;if(f)window.fetch=function(i,o){try{if(typeof i==="string"||i instanceof URL)i=px(i);else if(i&&i.url)i=new Request(px(i.url),i)}catch(e){}return f.call(this,i,o)};
var xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){arguments[1]=px(u);return xo.apply(this,arguments)};
var wo=window.open;window.open=function(u){if(u){say("fl0w3r-open",{target:new URL(u,REAL).href});return null}return wo.apply(this,arguments)};
var sa=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){if(/^(src|href|action|poster)$/i.test(n)&&typeof v==="string")v=px(v);return sa.call(this,n,v)};
[["HTMLImageElement","src"],["HTMLScriptElement","src"],["HTMLIFrameElement","src"],["HTMLSourceElement","src"],["HTMLMediaElement","src"],["HTMLLinkElement","href"],["HTMLAnchorElement","href"],["HTMLFormElement","action"]].forEach(function(p){try{var pr=window[p[0]].prototype,d=Object.getOwnPropertyDescriptor(pr,p[1]);if(d&&d.set)Object.defineProperty(pr,p[1],{get:d.get,set:function(v){d.set.call(this,px(v))},configurable:true})}catch(e){}});
["pushState","replaceState"].forEach(function(k){var o=history[k];history[k]=function(s,t,u){if(u!=null){try{REAL=new URL(u,REAL).href;say("fl0w3r-loc")}catch(e){}}return o.call(this,s,t)}});
document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href]");if(a&&a.target==="_blank"){e.preventDefault();say("fl0w3r-open",{target:new URL(a.getAttribute("href"),REAL).href})}},true);
window.addEventListener("load",function(){say("fl0w3r-loc")});say("fl0w3r-loc");
})();</script>`;
}
function rewriteHtml(html, base) {
    let out = html
        .replace(/<meta[^>]+http-equiv=["']?(content-security-policy|x-frame-options|refresh)["']?[^>]*>/gi, "")
        .replace(/<base\b[^>]*>/gi, "")
        .replace(/\s(integrity|nonce|crossorigin)=("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/(\s(?:href|src|action|poster|data-src)=)("([^"]*)"|'([^']*)')/gi, (_m, pre, quoted, d, s) => {
        const q = quoted[0];
        return `${pre}${q}${rewriteRef(d ?? s ?? "", base)}${q}`;
    })
        .replace(/(\ssrcset=)("([^"]*)"|'([^']*)')/gi, (_m, pre, quoted, d, s) => {
        const q = quoted[0];
        const val = (d ?? s ?? "").split(",").map((part) => {
            const [u, ...rest] = part.trim().split(/\s+/);
            return [rewriteRef(u ?? "", base), ...rest].join(" ");
        }).join(", ");
        return `${pre}${q}${val}${q}`;
    })
        .replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (_m, a, css, c) => a + rewriteCss(css, base) + c)
        .replace(/(\sstyle=)("([^"]*)"|'([^']*)')/gi, (_m, pre, quoted, d, s) => {
        const q = quoted[0];
        return `${pre}${q}${rewriteCss(d ?? s ?? "", base)}${q}`;
    });
    const tag = injected(base);
    out = /<head[^>]*>/i.test(out) ? out.replace(/<head[^>]*>/i, (m) => m + tag) : tag + out;
    return out;
}
function failPage(message, target) {
    const t = JSON.stringify(target);
    const body = `<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;background:#100B12;color:#f3d9e6;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><div><h2>This page didn't bloom</h2><p style="opacity:.7">${message.replace(/</g, "&lt;")}</p></div><script>parent.postMessage({type:"fl0w3r-fail",url:${t}},"*")</script>`;
    return new Response(body, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
const STRIP_RESPONSE = new Set([
    "x-frame-options", "content-security-policy", "content-security-policy-report-only", "set-cookie", "set-cookie2",
    "content-encoding", "content-length", "transfer-encoding", "connection", "strict-transport-security",
    "cross-origin-opener-policy", "cross-origin-embedder-policy", "cross-origin-resource-policy", "report-to",
    "nel", "permissions-policy", "link", "refresh", "alt-svc",
]);
async function handleProxy(request) {
    const self = new URL(request.url);
    const legacy = self.searchParams.get("url");
    if (self.pathname.startsWith("/api/proxy") && legacy) {
        try {
            return new Response(null, { status: 302, headers: { location: toProxyPath(legacy), "cache-control": "no-store" } });
        }
        catch {
            return new Response("Invalid or unsupported address.", { status: 400 });
        }
    }
    const raw = fromProxyPath(self);
    // Page code that built an address on the app's own host (e.g. via innerHTML or a WebSocket-free path we don't hook): re-aim it at the site that page came from.
    try {
        const r = raw ? new URL(raw) : null;
        const ref = request.headers.get("referer");
        if (r && r.host === self.host && ref) {
            const site = fromProxyPath(new URL(ref));
            if (site)
                return new Response(null, { status: 302, headers: { location: toProxyPath(new URL(r.pathname + r.search, site).href), "cache-control": "no-store" } });
        }
    }
    catch { /* fall through */ }
    const target = parseTarget(raw, self.hostname);
    if (!target)
        return new Response("Invalid or unsupported address.", { status: 400 });
    if (request.method === "GET" && youtubeId(target.href) && /text\/html/i.test(request.headers.get("accept") ?? "")) {
        // A YouTube video page: tell the browser window to switch to YouTube's own player, which plays inside frames.
        const msg = JSON.stringify({ type: "fl0w3r-loc", url: target.href }).replace(/</g, "\\u003c");
        return new Response(`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#07060b"><script>parent.postMessage(${msg},"*")</script>`, {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
        });
    }
    const headers = new Headers({
        "user-agent": UA,
        accept: request.headers.get("accept") ?? "*/*",
        "accept-language": request.headers.get("accept-language") ?? "en-US,en;q=0.9",
        referer: target.origin + "/",
    });
    const range = request.headers.get("range");
    if (range)
        headers.set("range", range);
    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    if (hasBody) {
        headers.set("origin", target.origin);
        const ct = request.headers.get("content-type");
        if (ct)
            headers.set("content-type", ct);
    }
    let upstream;
    try {
        const init = { method: request.method, headers, redirect: "manual", signal: AbortSignal.timeout(25000) };
        if (hasBody)
            init.body = await request.arrayBuffer();
        upstream = await fetch(target.href, init);
    }
    catch {
        return failPage("The site didn't respond.", target.href);
    }
    if (upstream.status >= 300 && upstream.status < 400) {
        const loc = upstream.headers.get("location");
        if (loc) {
            try {
                const next = new URL(loc, target);
                return new Response(null, { status: 302, headers: { location: proxied(next.href), "cache-control": "no-store" } });
            }
            catch { /* fall through */ }
        }
    }
    const out = new Headers();
    upstream.headers.forEach((v, k) => { if (!STRIP_RESPONSE.has(k.toLowerCase()))
        out.set(k, v); });
    out.set("access-control-allow-origin", "*");
    const type = upstream.headers.get("content-type") ?? "";
    if (/text\/html|application\/xhtml/i.test(type)) {
        const charset = /charset=([^;]+)/i.exec(type)?.[1]?.trim() ?? "utf-8";
        let text;
        try {
            text = new TextDecoder(charset).decode(await upstream.arrayBuffer());
        }
        catch {
            text = new TextDecoder("utf-8").decode(await upstream.arrayBuffer().catch(() => new ArrayBuffer(0)));
        }
        out.set("content-type", "text/html; charset=utf-8");
        out.set("cache-control", "no-store");
        return new Response(rewriteHtml(text, target), { status: upstream.status, headers: out });
    }
    if (/text\/css/i.test(type)) {
        out.set("content-type", "text/css; charset=utf-8");
        return new Response(rewriteCss(await upstream.text(), target), { status: upstream.status, headers: out });
    }
    return new Response(upstream.body, { status: upstream.status, headers: out });
}


export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/p/") || url.pathname.startsWith("/api/proxy")) {
      try { return await handleProxy(request); }
      catch (e) { return new Response("Proxy error.", { status: 502 }); }
    }
    return new Response("FL0W3R proxy is running.", { status: 200, headers: { "content-type": "text/plain" } });
  },
};
