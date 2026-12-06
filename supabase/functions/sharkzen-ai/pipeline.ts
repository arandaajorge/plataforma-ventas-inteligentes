import {generateCommercialDraft} from "./provider.ts";
import {reviewCommercialDraft} from "./response-shield.ts";
type Prompt={instructions:string;input:string};
type Gates={privacyApproved:()=>Promise<boolean>;reserve:()=>Promise<boolean>;stillEligible:()=>Promise<boolean>};
// No public endpoint invokes this pipeline yet.
export async function runCommercialPipeline(prompt:Prompt,gates:Gates,generate=generateCommercialDraft){
 if(!await gates.privacyApproved()||!await gates.stillEligible())return {status:"denied",automatic_send:false} as const;
 const draft=await generate(prompt,async()=>await gates.stillEligible()&&await gates.reserve());
 if(!await gates.stillEligible())return {status:"denied",automatic_send:false} as const;
 const review=reviewCommercialDraft(draft);
 if(review.status==="blocked")return {status:"blocked",flags:review.flags,automatic_send:false} as const;
 return {status:"human_review_required",draft,automatic_send:false} as const;
}
