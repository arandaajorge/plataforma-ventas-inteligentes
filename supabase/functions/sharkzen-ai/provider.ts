// Staged adapter. Do not invoke until privacy, quota and budget gates are implemented.
export async function generateCommercialDraft(prompt:{instructions:string;input:string},reserve:()=>Promise<boolean>,fetcher:typeof fetch=fetch):Promise<string>{
 if(Deno.env.get("SHARKZEN_AI_ENABLED")!=="true")throw new Error("AI_DISABLED");
 const key=Deno.env.get("SHARKZEN_OPENAI_API_KEY"),model=Deno.env.get("SHARKZEN_OPENAI_MODEL");
 if(!key||!model)throw new Error("AI_NOT_CONFIGURED");
 if(prompt.instructions.length>4000||prompt.input.length>30000)throw new Error("AI_INPUT_LIMIT");
 if(!await reserve())throw new Error("AI_QUOTA_DENIED");
 const response=await fetcher("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model,instructions:prompt.instructions,input:prompt.input,max_output_tokens:600,store:false}),signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw new Error(response.status===429?"AI_RATE_LIMIT":"AI_PROVIDER_ERROR");
 const result=await response.json();
 if(result.status!=="completed"||!Array.isArray(result.output))throw new Error("AI_INCOMPLETE");
 const parts:string[]=[];
 for(const item of result.output){if(item.type!=="message"||item.role!=="assistant"||!Array.isArray(item.content))continue;for(const part of item.content){if(part.type==="refusal")throw new Error("AI_REFUSAL");if(part.type==="output_text"&&typeof part.text==="string")parts.push(part.text);}}
 const draft=parts.join("\n").trim();if(!draft||draft.length>4000)throw new Error("AI_INVALID_OUTPUT");
 return draft;
}
