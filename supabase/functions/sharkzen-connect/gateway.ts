import {verifySignature} from "./signature.ts";
export async function gateway(req:Request,secret:string):Promise<Response>{
 const reply=(status:number)=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
 if(req.method!=="POST")return reply(405);
 if(!secret)return reply(503);
 const reader=req.body?.getReader();if(!reader)return reply(400);
 const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>262144){await reader.cancel();return reply(413);}chunks.push(value);}}catch{return reply(400);}finally{reader.releaseLock();}
 const body=new Uint8Array(size);let offset=0;for(const c of chunks){body.set(c,offset);offset+=c.length;}
 if(!await verifySignature(body,req.headers.get("x-hub-signature-256"),secret))return reply(401);
 // Valid signature is not account authorization. Never acknowledge or persist events yet.
 return reply(503);
}
