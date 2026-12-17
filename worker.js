// Entrega apenas imagens públicas de células do Google Sheets.
const ALLOWED_IMAGE_TYPES = /^(image\/(?:jpeg|png|webp|gif|avif))(?:;|$)/i;
function googlePhoto(raw) {
  if (!raw || raw.length > 2500) return null;
  try {
    const u = new URL(raw);
    if (u.origin !== "https://docs.google.com" || u.username || u.password || u.hash ||
        !/^\/sheets-images-rt\/[A-Za-z0-9_\-=]+$/.test(u.pathname) ||
        !u.searchParams.has("key") || [...u.searchParams.keys()].some(k => k !== "key")) return null;
    return u;
  } catch { return null; }
}
export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);
    if (incoming.pathname !== "/api/foto") return env.ASSETS.fetch(request);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, {status:405,headers:{"Allow":"GET, HEAD"}});
    const target = googlePhoto(incoming.searchParams.get("url"));
    if (!target) return new Response("Imagem inválida", {status:400});
    try {
      let response = await fetch(target.href, {redirect:"manual",headers:{"Accept":"image/*"}});
      if ([301,302,303,307,308].includes(response.status)) {
        const location = response.headers.get("location");
        if (!location) return new Response("Imagem indisponível",{status:502});
        const redirect = new URL(location,target);
        if (redirect.protocol !== "https:" || redirect.username || redirect.password ||
            !/^lh[0-9]+\.googleusercontent\.com$/.test(redirect.hostname)) return new Response("Imagem indisponível",{status:502});
        response = await fetch(redirect.href,{redirect:"manual",headers:{"Accept":"image/*"}});
      }
      const type = response.headers.get("content-type") || "";
      if (!response.ok || !ALLOWED_IMAGE_TYPES.test(type)) return new Response("Imagem indisponível",{status:502,headers:{"Cache-Control":"no-store"}});
      const size = Number(response.headers.get("content-length"));
      if (size > 20*1024*1024) return new Response("Imagem muito grande",{status:413});
      return new Response(request.method==="HEAD"?null:response.body,{headers:{"Content-Type":type,"Cache-Control":"public, max-age=60","X-Content-Type-Options":"nosniff"}});
    } catch { return new Response("Imagem indisponível",{status:502,headers:{"Cache-Control":"no-store"}}); }
  }
};
