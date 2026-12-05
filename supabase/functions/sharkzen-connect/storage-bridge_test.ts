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
Deno.test("duplicate requires exact account, sender, id and body",async()=>{
 const id="00000000-0000-0000-0000-000000000101";
 const row={event_id:event.event_id,external_sender_id:event.sender,body:event.body};
 for(const [rows,expected] of [[ [row],true ],[[],false],[[{...row,body:"different"}],false],[[{...row,external_sender_id:"999"}],false],[[{...row,event_id:"other"}],false]] as const){
 const bridge=createStorageBridge(key,async(input)=>{
 const u=new URL(String(input));
 if(u.pathname.endsWith("/connect_accounts")){
 if(u.searchParams.get("external_account_id")!=="eq.101"||u.searchParams.get("enabled")!=="eq.true"||u.searchParams.get("verified_at")!=="not.is.null")throw Error("account filter");
 return json([{id}]);
 }
 if(u.searchParams.get("account_id")!=="eq."+id||u.searchParams.get("event_id")!=="eq."+event.event_id)throw Error("message filter");
 return json(rows);
 });
 if(await bridge.confirmDuplicate(event)!==expected)throw Error("duplicate");
 }
});
Deno.test("unknown account does not query messages",async()=>{
 let calls=0;const bridge=createStorageBridge(key,async()=>{calls++;return json([]);});
 if(await bridge.confirmDuplicate(event)||calls!==1)throw Error("unknown account");
});
