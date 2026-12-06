import {resolveIdentity} from "./identity.ts";
Deno.test("identity resolution fails closed",async()=>{
 const account={id:"a",company_id:"c",enabled:true,verified_at:"2026-01-01"};
 const lead={lead_id:"l",company_id:"c",consent_at:"2026-01-01",opted_out_at:null,stage:"new"};
 const known=await resolveIdentity(account,"sender",async()=>lead);
 if(known.status!=="known_contact"||!known.draft_eligible||known.automatic_send||known.marketing_allowed)throw Error("known");
 const fresh=await resolveIdentity(account,"sender",async()=>null);
 if(fresh.status!=="new_contact"||fresh.marketing_allowed)throw Error("new");
 const wrong=await resolveIdentity(account,"sender",async()=>({...lead,company_id:"other"}));
 if(wrong.status!=="unavailable")throw Error("isolation");
 for(const row of [{...lead,opted_out_at:"2026-01-02"},{...lead,consent_at:null},{...lead,stage:"closed"}]){
 const result=await resolveIdentity(account,"sender",async()=>row);
 if(result.status!=="known_contact"||result.draft_eligible)throw Error("eligibility");
 }
 const disabled=await resolveIdentity({...account,enabled:false},"sender",async()=>{throw Error("lookup called")});
 if(disabled.status!=="unavailable")throw Error("disabled");
});
