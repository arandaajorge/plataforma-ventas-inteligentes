import { prepareCommercialPrompt } from "./prompt.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const headers={"Access-Control-Allow-Origin":"https://arandaajorge.github.io","Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Método no permitido"},405);
 try{
 const auth=req.headers.get("Authorization")||"";
 if(!auth.startsWith("Bearer "))return reply({error:"Inicia sesión"},401);
 const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error:ue}=await db.auth.getUser(auth.slice(7));
 if(ue||!user)return reply({error:"Sesión inválida"},401);
 const raw=await req.text();if(raw.length>10000)return reply({error:"Solicitud demasiado extensa"},413);
 const {company_id,lead_id,question,mode="preview"}=JSON.parse(raw);
 if(mode!=="preview")return reply({error:"Generación externa todavía desactivada"},503);
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 if(typeof company_id!=="string"||!uuid.test(company_id)||typeof lead_id!=="string"||!uuid.test(lead_id)||typeof question!=="string"||!question.trim()||question.length>2000)return reply({error:"Solicitud inválida"},400);
 const {data:member,error:me}=await db.from("company_members").select("role").eq("company_id",company_id).eq("user_id",user.id).maybeSingle();
 if(me||!member)return reply({error:"Acceso denegado"},403);
 const {data:lead,error:le}=await db.from("leads").select("id,intent,consent_at,opted_out_at,stage").eq("id",lead_id).eq("company_id",company_id).maybeSingle();
 if(le||!lead||!lead.consent_at||lead.opted_out_at||["closed","converted"].includes(lead.stage))return reply({error:"Prospecto no disponible o sin autorización de contacto"},403);
 const results=await Promise.all([db.from("products").select("name,description,price").eq("company_id",company_id).eq("status","active").limit(20),db.from("knowledge_entries").select("title,body").eq("company_id",company_id).eq("status","approved").limit(10),db.from("lead_assessments").select("style,experience,team,interest").eq("lead_id",lead_id).maybeSingle()]);
 if(results.some(r=>r.error))return reply({error:"No se pudo consultar el contexto"},500);
 const prompt=prepareCommercialPrompt({products:results[0].data||[],knowledge:results[1].data||[],intent:lead.intent,question});
 if(prompt.input.length>30000||prompt.instructions.length>4000)return reply({error:"Contexto demasiado extenso"},422);
 return reply({mode:"preview",message:"Contexto autorizado preparado. Generación externa desactivada hasta configurar proveedor, consentimiento de tratamiento y cuotas.",context_prepared:true,context_counts:{products:results[0].data?.length||0,knowledge:results[1].data?.length||0,assessment:!!results[2].data}});
 }catch{return reply({error:"No se pudo procesar la solicitud"},400)}
});