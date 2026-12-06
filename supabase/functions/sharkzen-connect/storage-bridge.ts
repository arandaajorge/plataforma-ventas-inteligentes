import type {WhatsAppEvent} from "./whatsapp.ts";
import type {StorageResult} from "./whatsapp-pipeline.ts";
export function createStorageBridge(projectUrl:string,secret:string,fetcher:typeof fetch=fetch){
 if(!secret.startsWith("sb_secret_"))throw Error("STORAGE_CONFIG");
 const url=URL.parse(projectUrl);
 if(!url||url.protocol!=="https:"||url.username||url.password||
    url.pathname!=="/"||url.search||url.hash)throw Error("STORAGE_CONFIG");
 const base=new URL("/rest/v1/",url).href;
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
 const r=await request("rpc/confirm_connect_duplicate",{method:"POST",body:JSON.stringify({p_channel:e.channel,p_external_account_id:e.external_account_id,p_event_id:e.event_id,p_sender:e.sender,p_body:e.body})});
 if(typeof r!=="boolean")throw Error("STORAGE_RESPONSE");
 return r;
 }
 };
}
