import {verifySignature} from "./signature.ts";
import {processWhatsApp,type StorageResult} from "./whatsapp-pipeline.ts";
import type {WhatsAppEvent} from "./whatsapp.ts";
type Config={enabled:boolean;appSecret:string;verifyToken:string;store:(e:WhatsAppEvent)=>Promise<StorageResult>;confirmDuplicate:(e:WhatsAppEvent)=>Promise<boolean>};
export async function webhook(req:Request,c:Config):Promise<Response>{
 const reply=(status:number,body:string|null=null)=>new Response(body,{status,headers:{"Cache-Control":"no-store","Content-Type":"text/plain"}});
 if(!c.enabled||!c.appSecret||c.verifyToken.length<32)return reply(503);
 if(req.method==="GET"){
 const q=new URL(req.url).searchParams;const challenge=q.get("hub.challenge");
 if(q.get("hub.mode")!=="subscribe"||q.get("hub.verify_token")!==c.verifyToken||!challenge||!/^\d{1,128}$/.test(challenge))return reply(403);
 return reply(200,challenge);
 }
 if(req.method!=="POST")return reply(405);
 if(!req.body)return reply(400);
 try{
 const reader=req.body.getReader();const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>262144){await reader.cancel();return reply(413);}chunks.push(value);}
 const raw=new Uint8Array(size);let offset=0;for(const chunk of chunks){raw.set(chunk,offset);offset+=chunk.length;}
 if(!await verifySignature(raw,req.headers.get("x-hub-signature-256"),c.appSecret))return reply(401);
 const payload=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
 const result=await processWhatsApp(payload,c.store,c.confirmDuplicate);
 return reply(result.complete?200:503);
 }catch{return reply(503);}
}
