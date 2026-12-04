import {simulatePilot} from "./pilot.ts";
Deno.test("synthetic pilot produces supervised draft",async()=>{const r=await simulatePilot();if(r.reserved!==1||r.result.status!=="human_review_required"||r.result.automatic_send!==false)throw Error("Pilot regression");});
