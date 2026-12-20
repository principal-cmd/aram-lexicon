const encoder = new TextEncoder();
const TTL = 8 * 60 * 60;
const COOKIE = "__Host-aram_session";
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const decode = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")), c=>c.charCodeAt(0));
async function keyFor(secret) {
  return crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
}
async function sign(key, value) {
  return b64(await crypto.subtle.sign("HMAC",key,encoder.encode(value)));
}
async function valid(key, token, students) {
  try {
    if (!token || token.length > 200) return false;
    const parts=token.split(".");
    if(parts.length!==4 || !/^\d{10}$/.test(parts[0]) || !/^[A-Za-z0-9_-]{22}$/.test(parts[1]) || !Object.hasOwn(students,parts[2])) return false;
    const exp=Number(parts[0]), now=Math.floor(Date.now()/1000);
    if(exp<=now || exp>now+TTL) return false;
    return await crypto.subtle.verify("HMAC",key,decode(parts[3]),encoder.encode(parts.slice(0,3).join(".")));
  } catch { return false; }
}
function cookie(request) {
  return (request.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1);
}
function secure(response) {
  const h=new Headers(response.headers);
  h.set("Cache-Control","private, no-store, max-age=0");
  h.set("CDN-Cache-Control","no-store");
  h.set("Cloudflare-CDN-Cache-Control","no-store");
  h.set("X-Content-Type-Options","nosniff");
  h.set("Referrer-Policy","same-origin");
  h.set("X-Frame-Options","DENY");
  h.append("Vary","Cookie");
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers:h});
}
function login(message="", status=200) {
  return secure(new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aram Learning Hub</title>
  <style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:linear-gradient(135deg,#ffffff,#ffffff);font:16px system-ui;color:#302719}main{width:min(340px,85vw);background:white;padding:28px;border-radius:20px;box-shadow:0 8px 30px #f9dc5222}input,button{box-sizing:border-box;width:100%;padding:12px;border-radius:9px;font:inherit;margin-top:10px}button{background:#f9dc52;color:#302719;border:0;cursor:pointer}input{border:1px solid #e5d69c}p{line-height:1.5}</style>
  <main><h1 lang="ta">அறம் தமிழ்ப்பள்ளி</h1><h2>Learning Hub</h2><p>Enter your student ID digits and the shared access password.</p><p role="alert">${message}</p>
  <form method="post" action="/__login"><label for="digits">Student ID ending (e.g. 1 or 01)</label><input id="digits" name="digits" type="text" inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" autocomplete="off" required><label for="password">Access password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="256"><button>Sign in</button></form></main></html>`,
  {status,headers:{"Content-Type":"text/html; charset=utf-8"}}));
}
function redirect(setCookie) {
  return secure(new Response(null,{status:303,headers:{Location:"/","Set-Cookie":setCookie}}));
}
// Pages may return a full asset for Range requests. Media players need 206
// responses to seek reliably on browsers such as Safari.
async function serveAsset(env, request) {
  const response=await env.ASSETS.fetch(request);
  const url=new URL(request.url), range=request.headers.get("Range");
  if(request.method!=="GET" || !/\.(mp3|m4a|wav|ogg)$/i.test(url.pathname) ||
     !range || response.status!==200) return response;
  const ifRange=request.headers.get("If-Range");
  if(ifRange && ifRange!==response.headers.get("ETag") &&
     ifRange!==response.headers.get("Last-Modified")) return response;
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!match || (!match[1] && !match[2])) return response;
  const bytes=new Uint8Array(await response.arrayBuffer()), size=bytes.length;
  let start,end;
  if(!match[1]) {
    const suffix=Number(match[2]);start=Math.max(0,size-suffix);end=size-1;
    if(suffix===0) start=size;
  } else {
    start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),size-1):size-1;
  }
  const headers=new Headers(response.headers);
  headers.delete("Content-Encoding");headers.delete("Transfer-Encoding");
  headers.set("Accept-Ranges","bytes");
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||start>end) {
    headers.set("Content-Range","bytes */"+size);headers.set("Content-Length","0");
    return new Response(null,{status:416,headers});
  }
  headers.set("Content-Range",`bytes ${start}-${end}/${size}`);
  headers.set("Content-Length",String(end-start+1));
  return new Response(bytes.slice(start,end+1),{status:206,headers});
}
export default {
  async fetch(request,env) {
    if(typeof env.HUB_PASSWORD!=="string" || env.HUB_PASSWORD.length<1 ||
       typeof env.SESSION_SECRET!=="string" || env.SESSION_SECRET.length<32)
      return secure(new Response("Learning Hub access is being configured.",{status:503}));
    let students;
    try {
      students=JSON.parse(env.STUDENTS_JSON);
      if(!students || typeof students!=="object" || Array.isArray(students) ||
         !Object.entries(students).every(([id,name])=>/^[0-9]{2}$/.test(id) && typeof name==="string" && /^[\p{L}\p{M} ]{1,80}$/u.test(name))) throw Error();
    } catch { return secure(new Response("Learning Hub access is being configured.",{status:503})); }
    const url=new URL(request.url);
    const key=await keyFor(env.SESSION_SECRET);
    if(url.pathname==="/__login" && request.method==="GET") return login();
    if(url.pathname==="/__login" || url.pathname==="/__logout") {
      if(request.method!=="POST") return secure(new Response("Method not allowed",{status:405}));
      if(request.headers.get("Origin")!==url.origin) return secure(new Response("Forbidden",{status:403}));
      if(url.pathname==="/__logout") return redirect(COOKIE+"=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0");
      const length=Number(request.headers.get("Content-Length")||0);
      if(length>2048) return secure(new Response("Too large",{status:413}));
      let supplied, digits;
      try {
        const body=await request.text();
        if(body.length>2048) return secure(new Response("Too large",{status:413}));
        const fields=new URLSearchParams(body); supplied=fields.get("password")||""; digits=(fields.get("digits")||"").trim();
        if(/^[1-9]$/.test(digits)) digits="0"+digits;
      } catch { return login("Invalid request.",400); }
      const candidate=await crypto.subtle.sign("HMAC",key,encoder.encode("password:"+supplied));
      if(!await crypto.subtle.verify("HMAC",key,candidate,encoder.encode("password:"+env.HUB_PASSWORD)))
        return login("Incorrect access details.",401);
      if(!Object.hasOwn(students,digits)) return login("Incorrect access details.",401);
      const nonce=b64(crypto.getRandomValues(new Uint8Array(16)));
      const payload=(Math.floor(Date.now()/1000)+TTL)+"."+nonce+"."+digits;
      return secure(new Response(null,{status:303,headers:{Location:"/__welcome","Set-Cookie":COOKIE+"="+payload+"."+await sign(key,payload)+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age="+TTL}}));
    }
    // The receiver shell is public. Curriculum media still requires a short-lived signed URL.
    if(request.method==="GET" && ["/songs/cast-receiver","/songs/cast-receiver.html","/songs/cast-receiver.js"].includes(url.pathname))
      return secure(await env.ASSETS.fetch(request));
    if(request.method==="GET" && url.pathname==="/__cast_asset") {
      const token=url.searchParams.get("token")||"";
      try {
        const [payload,signature,...extra]=token.split(".");
        if(extra.length || !payload || !signature || token.length>1500) throw Error();
        if(!await crypto.subtle.verify("HMAC",key,decode(signature),encoder.encode("cast:"+payload))) throw Error();
        const data=JSON.parse(new TextDecoder().decode(decode(payload)));
        if(!Number.isSafeInteger(data.exp) || data.exp<Math.floor(Date.now()/1000) ||
           !/^\/songs\/assets\/[A-Za-z0-9_.-]+$/.test(data.path)) throw Error();
        const assetUrl=new URL(data.path,url.origin);
        const headers=new Headers();
        if(request.headers.has("Range")) headers.set("Range",request.headers.get("Range"));
        return secure(await serveAsset(env,new Request(assetUrl,{method:"GET",headers})));
      } catch { return secure(new Response("Invalid or expired cast link",{status:403})); }
    }
    if(!await valid(key,cookie(request),students)) {
      if(request.method==="GET" && (request.headers.get("Accept")||"").includes("text/html")) return login();
      return secure(new Response("Authentication required",{status:401}));
    }
    if(url.pathname==="/__cast_manifest" && request.method==="GET") {
      const index=Number(url.searchParams.get("index"));
      if(!url.searchParams.has("index") || !Number.isInteger(index) || index<0 || index>1000)
        return secure(new Response("Invalid song",{status:400}));
      const source=await env.ASSETS.fetch(new Request(new URL("/songs/songs.json",url.origin)));
      if(!source.ok) return secure(new Response("Catalog unavailable",{status:503}));
      const songs=await source.json(), song=songs[index];
      if(!song || !Array.isArray(song.cues)) return secure(new Response("Unknown song",{status:404}));
      const signed=new Map();
      async function link(relative) {
        const path="/songs/"+relative;
        if(!/^\/songs\/assets\/[A-Za-z0-9_.-]+$/.test(path)) throw Error("Invalid asset");
        if(!signed.has(path)) {
          const payload=b64(encoder.encode(JSON.stringify({path,exp:Math.floor(Date.now()/1000)+7200})));
          const token=payload+"."+await sign(key,"cast:"+payload);
          signed.set(path,url.origin+"/__cast_asset?token="+encodeURIComponent(token));
        }
        return signed.get(path);
      }
      try {
        const result={title:song.title,audio:await link(song.audio),cues:[]};
        for(const cue of song.cues) result.cues.push({start:cue.start,text:cue.text,pic:await link(cue.pic)});
        return secure(Response.json(result));
      } catch {return secure(new Response("Unsupported song assets",{status:422}));}
    }
    if(url.pathname==="/__welcome" && request.method==="GET") {
      const digits=cookie(request).split(".")[2];
      const name=students[digits];
      return secure(new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Welcome to Aram</title>
      <style>body{margin:0;min-height:100vh;display:grid;place-items:center;overflow:hidden;background:linear-gradient(135deg,#fffdf4,#ffffff);color:#302719;font-family:system-ui;text-align:center}h1{font-size:clamp(2rem,8vw,5rem);animation:zoom 1.5s ease-in forwards;transform-origin:center}a{color:#302719}@keyframes zoom{0%{transform:scale(.65);opacity:0}20%{opacity:1}100%{transform:scale(1.8);opacity:1}}@media(prefers-reduced-motion:reduce){h1{animation:none}}</style>
      <main><h1>Hi ${name}!</h1><a href="/">Continue to Learning Hub</a></main><script>setTimeout(()=>location.replace("/"),matchMedia("(prefers-reduced-motion: reduce)").matches?700:1800)</script></html>`,{headers:{"Content-Type":"text/html; charset=utf-8"}}));
    }
    if(request.method!=="GET" && request.method!=="HEAD") return secure(new Response("Method not allowed",{status:405}));
    return secure(await serveAsset(env,request));
  }
};
