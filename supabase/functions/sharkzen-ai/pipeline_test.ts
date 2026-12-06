import {runCommercialPipeline} from "./pipeline.ts";
const prompt={instructions:"test",input:"test"};
const gates={privacyApproved:async()=>true,reserve:async()=>true,stillEligible:async()=>true};
Deno.test("privacy denial prevents generation",async()=>{const r=await runCommercialPipeline(prompt,{...gates,privacyApproved:async()=>false},async()=>{throw Error("Unexpected call");});if(r.status!=="denied")throw Error("Expected denial");});
Deno.test("blocked draft not returned",async()=>{const r=await runCommercialPipeline(prompt,gates,async()=>"Ingresos garantizados");if(r.status!=="blocked"||"draft" in r)throw Error("Expected blocked");});
Deno.test("safe draft requires human review",async()=>{const r=await runCommercialPipeline(prompt,gates,async()=>"¿Revisamos las condiciones oficiales?");if(r.status!=="human_review_required"||r.automatic_send!==false)throw Error("Expected review");});
