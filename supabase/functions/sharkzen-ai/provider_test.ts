import {generateCommercialDraft} from "./provider.ts";
const prompt={instructions:"Test",input:"Synthetic catalog"};
Deno.test("provider gates and simulated responses",async()=>{
 const names=["SHARKZEN_AI_ENABLED","SHARKZEN_OPENAI_API_KEY","SHARKZEN_OPENAI_MODEL"];
 const previous=names.map(n=>Deno.env.get(n));
 let calls=0;
 const mock=(async()=>{calls++;return Response.json({status:"completed",output:[{type:"message",role:"assistant",content:[{type:"output_text",text:"Borrador de prueba"}]}]});}) as typeof fetch;
 const rejects=async(fn:()=>Promise<unknown>,code:string)=>{try{await fn();}catch(e){if(e instanceof Error&&e.message===code)return;throw e;}throw Error("Expected "+code);};
 try{
 Deno.env.set(names[0],"false");
 await rejects(()=>generateCommercialDraft(prompt,async()=>true,mock),"AI_DISABLED");
 Deno.env.set(names[0],"true");Deno.env.set(names[1],"synthetic-test-key");Deno.env.set(names[2],"synthetic-model");
 await rejects(()=>generateCommercialDraft(prompt,async()=>false,mock),"AI_QUOTA_DENIED");
 if(calls!==0)throw Error("Unexpected provider call");
 const draft=await generateCommercialDraft(prompt,async()=>true,mock);
 if(draft!=="Borrador de prueba")throw Error("Invalid draft");
 await rejects(()=>generateCommercialDraft(prompt,async()=>true,async()=>new Response("",{status:429})),"AI_RATE_LIMIT");
 await rejects(()=>generateCommercialDraft(prompt,async()=>true,async()=>Response.json({status:"incomplete",output:[]})),"AI_INCOMPLETE");
 await rejects(()=>generateCommercialDraft(prompt,async()=>true,async()=>Response.json({status:"completed",output:[{type:"message",role:"assistant",content:[{type:"refusal"}]}]})),"AI_REFUSAL");
 }finally{names.forEach((n,i)=>previous[i]===undefined?Deno.env.delete(n):Deno.env.set(n,previous[i]!));}
});
