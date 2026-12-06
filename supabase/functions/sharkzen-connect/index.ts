import {webhook} from "./webhook.ts";
import {createStorageBridge} from "./storage-bridge.ts";
Deno.serve(async(req)=>{
 if(Deno.env.get("SHARKZEN_CONNECT_ENABLED")!=="true")return new Response(null,{status:503});
 try{
 const keys=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}");
 const bridge=createStorageBridge(Deno.env.get("SUPABASE_URL")||"",keys.default||"");
 return await webhook(req,{enabled:true,appSecret:Deno.env.get("SHARKZEN_META_APP_SECRET")||"",verifyToken:Deno.env.get("SHARKZEN_META_VERIFY_TOKEN")||"",...bridge});
 }catch{return new Response(null,{status:503});}
});
