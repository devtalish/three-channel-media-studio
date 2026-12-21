export const CHANNELS = Object.freeze(["islamic","kids","discovery"]);
export const STAGES = Object.freeze(["research","script","fact_check","specialist_review","storyboard","assets","audio","render","quality_control","human_review","private_upload","publication_review","published"]);
export const REQUIRED_GATES = Object.freeze({islamic:["script","specialist","final_video","thumbnail_metadata","publication"],kids:["script","specialist","final_video","thumbnail_metadata","publication"],discovery:["script","final_video","thumbnail_metadata","publication"]});
export function productionPlan(channel, localDate) {
  if (!CHANNELS.includes(channel)) throw new TypeError("Unsupported channel");
  const parts=typeof localDate==="string"?localDate.split("-"):[];
  if (parts.length!==3 || parts[0].length!==4 || parts[1].length!==2 || parts[2].length!==2 || parts.some(x=>!Number.isInteger(Number(x)))) throw new TypeError("Invalid localDate");
  const parsed=new Date(Date.UTC(Number(parts[0]),Number(parts[1])-1,Number(parts[2])));
  if (parsed.toISOString().slice(0,10)!==localDate) throw new TypeError("Invalid localDate");
  return {channel,localDate,stages:STAGES.filter(s=>s!=="published"),initialState:"queued",privacy:"private",requiresHumanApproval:true,zeroSpendOnly:true};
}
export function assertTransition({from,to,channel,approvals=[],rightsCleared=false,globalPaused=true}) {
  if (!STAGES.includes(to)) throw new TypeError("Unknown production stage");
  const a=STAGES.indexOf(from), b=STAGES.indexOf(to);
  if (a<0 || b!==a+1) throw new Error("INVALID_STAGE_TRANSITION");
  if (to==="published") {
    if (globalPaused) throw new Error("PRODUCTION_PAUSED");
    const required=REQUIRED_GATES[channel];
    if (!required || required.some(g=>!approvals.includes(g))) throw new Error("REQUIRED_APPROVALS_MISSING");
    if (!rightsCleared) throw new Error("ASSET_RIGHTS_NOT_CLEARED");
  }
  return true;
}
export function quotaAllows({state="disabled",dailyLimit=0,dailyUsed=0,monthlyLimit=0,monthlyUsed=0,estimatedUnits=1,monetaryLimit=0,estimatedCost=0,zeroSpendOnly=true}) {
  if (!["free_tier_enabled","paid_enabled_by_owner"].includes(state)) return false;
  if (zeroSpendOnly && state!=="free_tier_enabled") return false;
  if (![dailyLimit,dailyUsed,monthlyLimit,monthlyUsed,estimatedUnits,monetaryLimit,estimatedCost].every(Number.isFinite)) return false;
  if (estimatedUnits<0 || estimatedCost<0) return false;
  return dailyUsed+estimatedUnits<=dailyLimit && monthlyUsed+estimatedUnits<=monthlyLimit && estimatedCost<=monetaryLimit;
}
export function assertZeroSpend(env) {
  if (env.ZERO_SPEND_ONLY!=="false" && env.PROVIDER_PAID==="true") throw new Error("PAID_PROVIDER_BLOCKED_IN_ZERO_SPEND_MODE");
  if (env.GLOBAL_PAUSED!=="false") throw new Error("PRODUCTION_PAUSED");
  return true;
}
