import {prepareCommercialPrompt} from "./prompt.ts";
import {runCommercialPipeline} from "./pipeline.ts";
// Synthetic-only offline pilot. No credentials, external calls or customer records.
export async function simulatePilot(){
 const prompt=prepareCommercialPrompt({products:[{name:"Libreta de demostración",description:"80 hojas",price:100}],knowledge:[{title:"Condiciones de demostración",body:"Consultar disponibilidad antes de confirmar."}],intent:"purchase",question:"¿Qué características tiene el producto?"});
 let reserved=0;
 const result=await runCommercialPipeline(prompt,{privacyApproved:async()=>true,stillEligible:async()=>true,reserve:async()=>{if(reserved>=1)return false;reserved++;return true;}},async(_prompt,reserve)=>{if(!await reserve())throw Error("AI_QUOTA_DENIED");return "La libreta de demostración tiene 80 hojas y cuesta $100 MXN. ¿Deseas consultar disponibilidad?";});
 return {mode:"synthetic_offline",reserved,result};
}
