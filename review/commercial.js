(()=>{"use strict";
const root=document.getElementById("commercialPanel");
const company=root.querySelector("select");
const status=root.querySelector("[role=status]");
const form=root.querySelector("form");
let user=null, memberships=[], epoch=0;
function msg(s){status.textContent=s;}
function reset(){epoch++;user=null;memberships=[];company.replaceChildren();form.reset();root.hidden=true;form.hidden=true;}
async function load(){
 const token=++epoch; form.hidden=true;form.reset();
 const cid=company.value, uid=user?.id;
 if(!cid||!uid)return;
 const {data,error}=await supabaseClient.from("partner_profiles").select("display_name,purchase_url,recruitment_url").eq("company_id",cid).eq("user_id",uid).maybeSingle();
 if(token!==epoch)return;
 if(error){msg(error.message);return;}
 for(const key of ["display_name","purchase_url","recruitment_url"])form.elements[key].value=data?.[key]||"";
 form.hidden=false;msg("Perfil comercial listo.");
}
async function init(session){
 reset();if(!session)return;
 user=session.user;const token=epoch;
 const {data,error}=await supabaseClient.from("company_members").select("company_id,role,companies(name)").eq("user_id",user.id);
 if(token!==epoch)return;
 root.hidden=false;
 if(error){msg(error.message);return;}
 memberships=data||[];
 for(const m of memberships){const o=document.createElement("option");o.value=m.company_id;o.textContent=m.companies?.name||m.company_id;company.append(o);}
 if(!memberships.length){msg("No tienes empresa asignada.");return;}
 await load();
}
company.addEventListener("change",load);
form.addEventListener("submit",async e=>{
 e.preventDefault();const token=epoch,cid=company.value,uid=user?.id;
 if(!uid||!memberships.some(m=>m.company_id===cid))return;
 const fields=new FormData(form);const row={company_id:cid,user_id:uid,display_name:String(fields.get("display_name")).trim()};
 for(const key of ["purchase_url","recruitment_url"]){
 const value=String(fields.get(key)).trim();
 if(value){try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password)throw Error();}catch{msg("Utiliza un enlace HTTPS válido.");return;}}
 row[key]=value||null;
 }
 const button=form.querySelector("button");button.disabled=true;
 try{const {error}=await supabaseClient.from("partner_profiles").upsert(row,{onConflict:"company_id,user_id"}).select("id").single();if(token===epoch)msg(error?error.message:"Perfil guardado. Enlaces pendientes de validación oficial.");}
 catch(err){if(token===epoch)msg(err.message);}finally{button.disabled=false;}
});
supabaseClient.auth.onAuthStateChange((event,session)=>{if(["INITIAL_SESSION","SIGNED_IN","SIGNED_OUT"].includes(event))setTimeout(()=>init(session).catch(e=>msg(e.message)),0);});
})();