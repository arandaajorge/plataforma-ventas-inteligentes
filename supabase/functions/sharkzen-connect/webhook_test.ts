import {webhook} from "./webhook.ts";
const config={enabled:true,appSecret:"synthetic",verifyToken:"x".repeat(32),store:async()=>"stored" as const,confirmDuplicate:async()=>false};
Deno.test("disabled and verification challenge",async()=>{
 const url="https://example.invalid/?hub.mode=subscribe&hub.verify_token="+config.verifyToken+"&hub.challenge=123";
 if((await webhook(new Request(url),{...config,enabled:false})).status!==503)throw Error("disabled");
 const r=await webhook(new Request(url),config);if(r.status!==200||await r.text()!=="123")throw Error("challenge");
 if((await webhook(new Request("https://example.invalid/"),config)).status!==403)throw Error("unauthorized");
});
Deno.test("signed payload only",async()=>{
 const body=JSON.stringify({object:"whatsapp_business_account",entry:[{changes:[{field:"messages",value:{messaging_product:"whatsapp",metadata:{phone_number_id:"101"},messages:[{id:"synthetic",type:"text",from:"123",text:{body:"hola"}}]}}]}]});
 const enc=new TextEncoder();const key=await crypto.subtle.importKey("raw",enc.encode(config.appSecret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const sig="sha256="+Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(body))),b=>b.toString(16).padStart(2,"0")).join("");
 const req=(signature:string)=>new Request("https://example.invalid/",{method:"POST",body,headers:{"x-hub-signature-256":signature}});
 let calls=0;const c={...config,store:async()=>{calls++;return "stored" as const;}};
 if((await webhook(req("invalid"),c)).status!==401||calls!==0)throw Error("signature");
 if((await webhook(req(sig),c)).status!==200||Number(calls)!==1)throw Error("store");
 if((await webhook(req(sig),{...c,store:async()=>"unavailable"})).status!==503)throw Error("failure");
});
