import {parseWhatsApp} from "./whatsapp.ts";
const payload=(message:unknown)=>({object:"whatsapp_business_account",entry:[{changes:[{field:"messages",value:{messaging_product:"whatsapp",metadata:{phone_number_id:"101"},messages:[message]}}]}]});
const msg={type:"text",id:"wamid.synthetic",from:"5215550000000",text:{body:"Hola"}};
Deno.test("normalizes synthetic text",()=>{const e=parseWhatsApp(payload(msg));if(e.length!==1||e[0].external_account_id!=="101"||e[0].body!=="Hola"||e[0].event_id!==msg.id||e[0].sender!==msg.from)throw Error("mapping");});
Deno.test("rejects invalid payloads",()=>{for(const p of [null,payload({...msg,from:"invalid"}),payload({...msg,text:{body:""}}),payload({...msg,id:""})]){let rejected=false;try{parseWhatsApp(p)}catch{rejected=true}if(!rejected)throw Error("accepted invalid");}});
Deno.test("status-only notification produces no message",()=>{if(parseWhatsApp({object:"whatsapp_business_account",entry:[{changes:[{field:"messages",value:{messaging_product:"whatsapp",statuses:[]}}]}]}).length)throw Error("status");});

Deno.test("mixed media batch preserves text",()=>{const p=payload(msg);p.entry[0].changes[0].value.messages.push({...msg,type:"image",id:"media"}, {...msg,id:"second"});const e=parseWhatsApp(p);if(e.length!==2||e[1].event_id!=="second")throw Error("mixed batch");});
Deno.test("media counts toward batch limit",()=>{const p=payload(msg);p.entry[0].changes[0].value.messages=Array.from({length:101},()=>({...msg,type:"audio"}));let rejected=false;try{parseWhatsApp(p)}catch{rejected=true}if(!rejected)throw Error("limit");});
