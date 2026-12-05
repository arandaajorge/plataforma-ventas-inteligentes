type Obj=Record<string,unknown>;
const obj=(x:unknown):Obj|null=>x!==null&&typeof x==="object"&&!Array.isArray(x)?x as Obj:null;
export type WhatsAppEvent={channel:"whatsapp";external_account_id:string;event_id:string;sender:string;body:string};
export function parseWhatsApp(payload:unknown):WhatsAppEvent[]{
 const root=obj(payload);
 if(root?.object!=="whatsapp_business_account"||!Array.isArray(root.entry))throw Error("INVALID_PAYLOAD");
 const events:WhatsAppEvent[]=[];
 let seen=0;
 for(const entry of root.entry){
 const changes=obj(entry)?.changes;
 if(!Array.isArray(changes))throw Error("INVALID_CHANGES");
 for(const change of changes){
 const c=obj(change);if(c?.field!=="messages")continue;
 const v=obj(c.value);if(!v||v.messaging_product!=="whatsapp")throw Error("INVALID_VALUE");
 if(v.messages===undefined)continue;
 const account=obj(v.metadata)?.phone_number_id;
 if(typeof account!=="string"||!/^\d{1,128}$/.test(account)||!Array.isArray(v.messages))throw Error("INVALID_ACCOUNT");
 for(const raw of v.messages){
 const m=obj(raw);if(!m)throw Error("INVALID_MESSAGE");
 if(++seen>100)throw Error("BATCH_LIMIT");
 if(typeof m.type!=="string"||!m.type.trim())throw Error("INVALID_MESSAGE");
 if(m.type!=="text")continue;
 const id=m.id,sender=m.from,body=obj(m.text)?.body;
 if(typeof id!=="string"||!id.trim()||id.length>512||typeof sender!=="string"||!/^\d{1,256}$/.test(sender)||typeof body!=="string"||!body.trim()||body.length>4000)throw Error("INVALID_MESSAGE");
 events.push({channel:"whatsapp",external_account_id:account,event_id:id,sender,body});
 if(events.length>100)throw Error("BATCH_LIMIT");
 }
 }
 }
 return events;
}
