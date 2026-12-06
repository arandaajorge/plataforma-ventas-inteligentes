import {createStorageBridge} from "./storage-bridge.ts";
const event={channel:"whatsapp" as const,external_account_id:"101",event_id:"wamid.synthetic",sender:"123",body:"hola"};
const key="sb_secret_synthetic";
const json=(v:unknown)=>new Response(JSON.stringify(v),{status:200});
Deno.test("RPC uses server key and exact parameters",async()=>{
 const bridge=createStorageBridge(key,async(input,init)=>{
 if(!String(input).endsWith("/rpc/store_connect_message")||init?.method!=="POST"||new Headers(init.headers).get("apikey")!==key||init.redirect!=="error")throw Error("request");
 const p=JSON.parse(String(init.body));
 if(p.p_channel!==event.channel||p.p_external_account_id!==event.external_account_id||p.p_event_id!==event.event_id||p.p_sender!==event.sender||p.p_body!==event.body)throw Error("parameters");
 return json("stored");
 });
 if(await bridge.store(event)!=="stored")throw Error("store");
});
Deno.test("invalid configuration and failed responses reject",async()=>{
 let rejected=false;try{createStorageBridge("public");}catch{rejected=true;}if(!rejected)throw Error("key");
 for(const response of [()=>new Response("",{status:503}),()=>json("unexpected"),()=>new Response("invalid"),()=>{throw Error("network");}]){
 let failed=false;try{await createStorageBridge(key,async()=>response()).store(event);}catch{failed=true;}if(!failed)throw Error("accepted failure");
 }
});
Deno.test("duplicate confirmation uses exact RPC arguments",async()=>{
 for(const expected of [true,false]){
 const bridge=createStorageBridge(key,async(input,init)=>{
 if(!String(input).endsWith("/rpc/confirm_connect_duplicate")||init?.method!=="POST")throw Error("rpc");
 const p=JSON.parse(String(init.body));
 if(p.p_channel!==event.channel||p.p_external_account_id!==event.external_account_id||p.p_event_id!==event.event_id||p.p_sender!==event.sender||p.p_body!==event.body)throw Error("parameters");
 return json(expected);
 });
 if(await bridge.confirmDuplicate(event)!==expected)throw Error("confirmation");
 }
});
