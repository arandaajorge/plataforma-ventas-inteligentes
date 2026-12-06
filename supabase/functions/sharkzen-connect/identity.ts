export type Identity = {lead_id:string;company_id:string;consent_at:string|null;opted_out_at:string|null;stage:string};
export type Account = {id:string;company_id:string;enabled:boolean;verified_at:string|null};
export async function resolveIdentity(account:Account|null,sender:string,lookup:(accountId:string,sender:string)=>Promise<Identity|null>){
 if(!account?.enabled||!account.verified_at||!sender.trim()||sender.length>256)return {status:"unavailable"} as const;
 const lead=await lookup(account.id,sender);
 if(!lead)return {status:"new_contact",automatic_send:false,marketing_allowed:false} as const;
 if(lead.company_id!==account.company_id)return {status:"unavailable"} as const;
 return {status:"known_contact",lead_id:lead.lead_id,automatic_send:false,marketing_allowed:false,draft_eligible:!!lead.consent_at&&!lead.opted_out_at&&["new","qualified","presented","referred"].includes(lead.stage)} as const;
}
