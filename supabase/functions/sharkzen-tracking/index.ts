const headers={"Access-Control-Allow-Origin":"https://arandaajorge.github.io","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Content-Type":"application/json"};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Método no permitido"},405);
 // Private pilot only. Never accept a public publishable key as authorization.
 const pilot=Deno.env.get("SHARKZEN_TRACKING_PILOT_TOKEN");
 if(!pilot||pilot.length<32||req.headers.get("authorization")!=="Bearer "+pilot)return reply({error:"No autorizado"},401);
 try{
 const raw=await req.text();if(raw.length>4096)return reply({error:"Solicitud demasiado grande"},413);
 const b=JSON.parse(raw);
 if(typeof b?.event_id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(b.event_id))return reply({error:"Identificador inválido"},400);
 if(typeof b?.slug!=="string"||!/^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$/.test(b.slug)||!["store_visit","purchase_click","recruitment_click"].includes(b.kind))return reply({error:"Evento inválido"},400);
 const secret=Deno.env.get("SHARKZEN_TURNSTILE_SECRET");
 if(!secret)return reply({error:"Verificación pendiente de configuración"},503);
 if(typeof b.turnstile_token!=="string"||!b.turnstile_token||b.turnstile_token.length>2048)return reply({error:"Verificación requerida"},400);
 const check=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({secret,response:b.turnstile_token}),signal:AbortSignal.timeout(8000)});
 if(!check.ok)return reply({error:"Verificación no disponible"},503);
 const verdict=await check.json();
 if(verdict.success!==true||verdict.hostname!=="arandaajorge.github.io"||verdict.action!==b.kind||verdict.cdata!==b.event_id)return reply({error:"Verificación rechazada"},403);
 const base=Deno.env.get("SUPABASE_URL");const key=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default;
 if(!base||!key)return reply({error:"Configuración pendiente"},503);
 const r=await fetch(base+"/rest/v1/rpc/record_unique_referral",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({store_slug:b.slug,event_kind:b.kind,event_id:b.event_id}),signal:AbortSignal.timeout(8000)});
 if(!r.ok)return reply({error:"No se pudo registrar"},502);
 const data=await r.json();if(data?.duplicate)return reply({duplicate:true},409);if(data?.limited)return reply({error:"Límite temporal alcanzado"},429);if(!data?.recorded)return reply({error:"Referencia no disponible"},404);
 if(b.kind!=="store_visit"){const u=new URL(data.destination);if(u.protocol!=="https:"||u.username||u.password)return reply({error:"Destino no válido"},422);}
 return reply(data);
 }catch{return reply({error:"Solicitud no procesada"},400);}
});