import {reviewCommercialDraft} from "./response-shield.ts";
Deno.test("blocks high-risk examples",()=>{for(const draft of ["Este producto cura la diabetes","Ingresos garantizados","Comparte tu contraseña","Resultados garantizados",""]){if(reviewCommercialDraft(draft).status!=="blocked")throw Error("Expected blocked");}});
Deno.test("ordinary draft still requires human review",()=>{const result=reviewCommercialDraft("¿Quieres revisar las características y condiciones oficiales?");if(result.status!=="human_review_required"||result.automatic_send!==false)throw Error("Expected review");});
