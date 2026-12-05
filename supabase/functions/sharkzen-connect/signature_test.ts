import {verifySignature} from "./signature.ts";
Deno.test("HMAC SHA256 known vector and rejection cases",async()=>{
 const body=new TextEncoder().encode("The quick brown fox jumps over the lazy dog");
 const header="sha256=f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8";
 if(!await verifySignature(body,header,"key"))throw Error("valid signature rejected");
 for(const [b,h,s] of [[body,header,"wrong"],[new TextEncoder().encode("tampered"),header,"key"],[body,null,"key"],[body,"sha256=abc","key"],[body,header,""],[new Uint8Array(262145),header,"key"]] as const){
 if(await verifySignature(b,h,s))throw Error("invalid signature accepted");
 }
});
