import {gateway} from "./gateway.ts";
Deno.test("gateway rejects invalid requests and keeps signed ingestion disabled",async()=>{
 const url="https://example.invalid/webhook";
 const body="The quick brown fox jumps over the lazy dog";
 const signature="sha256=f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8";
 const post=(body:string,header:string)=>new Request(url,{method:"POST",body,headers:{"x-hub-signature-256":header}});
 const cases:[Request,string,number][]=[[new Request(url),"key",405],[post(body,signature),"",503],[post(body,"bad"),"key",401],[post(body,signature),"key",503],[post("x".repeat(262145),signature),"key",413]];
 for(const [req,key,status] of cases){const r=await gateway(req,key);if(r.status!==status)throw Error("Unexpected status "+r.status);}
});
