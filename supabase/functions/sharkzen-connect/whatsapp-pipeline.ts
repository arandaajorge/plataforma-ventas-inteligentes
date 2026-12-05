import {parseWhatsApp,type WhatsAppEvent} from "./whatsapp.ts";
export type StorageResult="stored"|"duplicate"|"invalid"|"unavailable"|"unknown_sender";
export async function processWhatsApp(payload:unknown,store:(event:WhatsAppEvent)=>Promise<StorageResult>,confirmDuplicate:(event:WhatsAppEvent)=>Promise<boolean>){
 const events=parseWhatsApp(payload);
 let stored=0,duplicates=0;
 for(const event of events){
 const result=await store(event);
 if(result==="stored"){stored++;continue;}
 if(result==="duplicate"&&await confirmDuplicate(event)){duplicates++;continue;}
 return {complete:false,stored,duplicates,automatic_send:false} as const;
 }
 return {complete:true,stored,duplicates,automatic_send:false} as const;
}
