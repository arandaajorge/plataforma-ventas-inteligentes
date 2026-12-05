(()=>{
"use strict";
const dash=document.getElementById("dashboard");if(!dash)return;
function wrap(form,label){
 if(!form||form.closest("details"))return;
 const details=document.createElement("details");details.className="sz-form-fold";
 const summary=document.createElement("summary");summary.textContent=label;details.append(summary);
 form.before(details);details.append(form);
 form.addEventListener("focusin",()=>{details.open=true;});
}
wrap(document.getElementById("productForm"),"Registrar o editar producto");
for(const section of dash.querySelectorAll("#commercialPanel > section")){
 const title=section.querySelector("h3")?.textContent.trim()||"";
 if(title==="Promociones"||title==="CRM · Prospectos")wrap(section.querySelector("form"),title==="Promociones"?"Crear promoción":"Registrar prospecto");
}
const productForm=document.getElementById("productForm");
const cancel=document.getElementById("cancelEditButton");
if(productForm&&cancel)new MutationObserver(()=>{if(!cancel.classList.contains("hidden"))productForm.closest("details").open=true;}).observe(cancel,{attributes:true,attributeFilter:["class"]});
})();