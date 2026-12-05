import type {WhatsAppEvent} from "./whatsapp.ts";
import type {StorageResult} from "./whatsapp-pipeline.ts";
export function createStorageBridge(secret:string,fetcher:typeof fetch=fetch){
 if(!secret.startsWith("sb_secret_"))throw Error("STORAGE_CONFIG");
 const base="https://gsnzwgsnmidelkyztjag.supabase.co/rest/v1/";
 async function request(path:string,init:RequestInit):Promise<unknown>{
 const response=await fetcher(base+path,{...init,headers:{apikey:secret,"Content-Type":"application/json"},redirect:"error",signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw Error("STORAGE_UNAVAILABLE");
 return await response.json();
 }
 return {
 async store(e:WhatsAppEvent):Promise<StorageResult>{
 const r=await request("rpc/store_connect_message",{method:"POST",body:JSON.stringify({p_channel:e.channel,p_external_account_id:e.external_account_id,p_event_id:e.event_id,p_sender:e.sender,p_body:e.body})});
 if(r==="stored"||r==="duplicate"||r==="invalid"||r==="unavailable"||r==="unknown_sender")return r;
 throw Error("STORAGE_RESPONSE");
 },
 async confirmDuplicate(e:WhatsAppEvent):Promise<boolean>{
 // Account relation is not a direct foreign key; use a separate account lookup instead.
 const a=new URLSearchParams({select:"id",channel:"eq."+e.channel,external_account_id:"eq."+e.external_account_id,enabled:"eq.true",verified_at:"not.is.null",limit:"2"});
 const accounts=await request("connect_accounts?"+a,{method:"GET"});
 if(!Array.isArray(accounts)||accounts.length!==1||typeof accounts[0]?.id!=="string"||!/^[0-9a-f-]{36}$/i.test(accounts[0].id))return false;
 const m=new URLSearchParams({select:"event_id,external_sender_id,body",account_id:"eq."+accounts[0].id,event_id:"eq."+e.event_id,limit:"2"});
 const rows=await request("connect_inbound_messages?"+m,{method:"GET"});
 return Array.isArray(rows)&&rows.length===1&&rows[0]?.event_id===e.event_id&&rows[0]?.external_sender_id===e.sender&&rows[0]?.body===e.body;
 }
 };
}
