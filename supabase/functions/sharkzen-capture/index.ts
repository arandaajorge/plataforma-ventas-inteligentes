const headers={"Access-Control-Allow-Origin":"https://arandaajorge.github.io","Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Método no permitido"},405);
 // Fail closed until privacy, verified contact and anti-abuse controls are approved.
 if(Deno.env.get("SHARKZEN_CAPTURE_ENABLED")!=="true")return reply({error:"Captación todavía no habilitada"},503);
 // No live intake in this version, even if the environment flag changes.
 return reply({error:"Verificación de contacto pendiente"},503);
});