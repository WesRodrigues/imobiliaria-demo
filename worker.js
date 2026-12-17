// Recebe exclusivamente imagens de imóveis disponíveis da automação do Google.
const CATALOG="https://script.google.com/macros/s/AKfycbwomNdjICLtH3Ox7ZwNEVvJdhnJLK13-qo-_ovImZuEdHR2aIvOEUJQd1YYYx8H0edz/exec";
const ALLOWED=/^image\/(jpeg|png|webp|gif|avif)$/i;
const fail=(status=502)=>new Response("Imagem indisponível",{status,headers:{"Cache-Control":"no-store"}});
export default {
  async fetch(request,env) {
    const incoming=new URL(request.url);
    if(incoming.pathname!=="/api/foto")return env.ASSETS.fetch(request);
    if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405,headers:{Allow:"GET, HEAD"}});
    const id=incoming.searchParams.get("id")||"", slot=incoming.searchParams.get("slot")||"";
    if(!id.trim()||id.length>100||!["1","2"].includes(slot))return fail(400);
    const q=new URLSearchParams({photo:id,slot});
    try {
      const result=await fetch(CATALOG+"?"+q,{redirect:"follow",headers:{Accept:"application/json"}});
      if(!result.ok)return fail();
      const image=await result.json();
      if(image.status!=="ok"||!ALLOWED.test(image.type||"")||typeof image.base64!=="string"||image.base64.length>12*1024*1024)return fail();
      const bytes=Uint8Array.from(atob(image.base64),c=>c.charCodeAt(0));
      if(bytes.length>8*1024*1024||!bytes.length)return fail(413);
      return new Response(request.method==="HEAD"?null:bytes,{headers:{"Content-Type":image.type,"Cache-Control":"public, max-age=60","X-Content-Type-Options":"nosniff"}});
    }catch{return fail();}
  }
};
