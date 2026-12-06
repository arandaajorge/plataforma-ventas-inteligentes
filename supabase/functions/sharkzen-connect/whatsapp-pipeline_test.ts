import {processWhatsApp} from "./whatsapp-pipeline.ts";
const payload={object:"whatsapp_business_account",entry:[{changes:[{field:"messages",value:{messaging_product:"whatsapp",metadata:{phone_number_id:"101"},messages:["a","b"].map(id=>({id,type:"text",from:"123",text:{body:"hola"}}))}}]}]};
Deno.test("partial failure does not complete; retry verifies duplicate",async()=>{
 const saved=new Set<string>();let fail=true;
 const store=async(e:{event_id:string})=>{if(saved.has(e.event_id))return "duplicate" as const;if(e.event_id==="b"&&fail)return "unavailable" as const;saved.add(e.event_id);return "stored" as const;};
 const confirm=async(e:{event_id:string})=>saved.has(e.event_id);
 const first=await processWhatsApp(payload,store,confirm);
 if(first.complete||first.stored!==1)throw Error("partial");
 fail=false;
 const retry=await processWhatsApp(payload,store,confirm);
 if(!retry.complete||retry.stored!==1||retry.duplicates!==1||retry.automatic_send)throw Error("retry");
});
Deno.test("reservation alone is not confirmed storage",async()=>{
 const result=await processWhatsApp(payload,async()=>"duplicate",async()=>false);
 if(result.complete||result.duplicates)throw Error("false acknowledgment");
});
Deno.test("invalid payload never calls storage",async()=>{
 let called=false,rejected=false;
 try{await processWhatsApp(null,async()=>{called=true;return "stored";},async()=>false);}catch{rejected=true;}
 if(called||!rejected)throw Error("invalid");
});
