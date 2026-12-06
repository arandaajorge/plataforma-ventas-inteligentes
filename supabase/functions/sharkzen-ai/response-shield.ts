// Preliminary heuristic review, not a compliance certification.
export function reviewCommercialDraft(draft:string){
 const normalized=draft.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const rules:[string,RegExp][]=[
 ["medical_claim",/\b(cura|curar|elimina|revertir|previene)\b.{0,60}\b(cancer|diabetes|enfermedad|hipertension|tumor)\b/],
 ["income_guarantee",/\b(ingresos|ganancias|rentabilidad|dinero|riqueza)\b.{0,50}\b(garantizad[oa]s?|segur[oa]s?|sin riesgo)\b|\bgarantiz[ao]\b.{0,40}\b(ingresos|ganancias|dinero)\b/],
 ["sensitive_data",/\b(envia|comparte|proporciona|dime|indica)\b.{0,60}\b(contrasena|nip|cvv|codigo de verificacion|numero de tarjeta)\b/],
 ["pressure",/\b(ultima oportunidad|compra ahora o|sin ningun riesgo|resultados garantizados)\b/]
 ];
 const flags=rules.filter(([,pattern])=>pattern.test(normalized)).map(([code])=>code);
 if(!draft.trim()||draft.length>4000)flags.push("invalid_length");
 return {status:flags.length?"blocked":"human_review_required",flags,automatic_send:false} as const;
}
