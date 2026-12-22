const CHANNELS=["islamic","kids","discovery"];
const DISALLOWED_KIDS=/(dangerous challenge|choking|weapon|self[- ]harm|suicide|sexual|personal information|home address|phone number)/i;
const NO_FACES=/(visible human face|face close[- ]?up|depict(?:ion)? of (?:a )?prophet|prophet(?:'s)? (?:face|body|image)|actor portraying a prophet)/i;
export function validateEditorialPackage(pkg) {
  if(!pkg||typeof pkg!=="object"||!CHANNELS.includes(pkg.channel))throw new TypeError("INVALID_EDITORIAL_PACKAGE");
  if(typeof pkg.title!=="string"||!pkg.title.trim()||pkg.title.length>100)throw new TypeError("INVALID_EDITORIAL_TITLE");
  if(typeof pkg.hook!=="string"||pkg.hook.trim().length<10||pkg.hook.length>500)throw new TypeError("INVALID_EDITORIAL_HOOK");
  if(typeof pkg.narration!=="string"||pkg.narration.trim().length<80||pkg.narration.length>30000)throw new TypeError("INVALID_NARRATION");
  if(!Array.isArray(pkg.scenes)||pkg.scenes.length<3||pkg.scenes.length>40)throw new TypeError("INVALID_STORYBOARD");
  const scenes=pkg.scenes.map((s,i)=>{
    if(!s||typeof s.visual!=="string"||s.visual.trim().length<10||s.visual.length>500)throw new TypeError("INVALID_SCENE_VISUAL_"+i);
    if(!Number.isFinite(s.duration)||s.duration<2||s.duration>30)throw new TypeError("INVALID_SCENE_DURATION_"+i);
    if(pkg.channel==="islamic"&&NO_FACES.test(s.visual))throw new Error("ISLAMIC_VISUAL_POLICY_VIOLATION");
    if(pkg.channel==="kids"&&(typeof s.lyricLine!=="string"||!s.lyricLine.trim()))throw new Error("KIDS_SCENE_LYRIC_ALIGNMENT_REQUIRED");
    if(pkg.channel==="kids"&&DISALLOWED_KIDS.test(s.visual+" "+s.lyricLine))throw new Error("KIDS_SAFETY_POLICY_VIOLATION");
    return Object.freeze({...s});
  });
  if(pkg.channel==="kids"){
    const o=pkg.originality||{};
    if(pkg.audienceAge!=="3-8"||pkg.madeForKids!==true||o.lyrics!==true||o.melody!==true||o.music!==true||o.characters!==true)throw new Error("KIDS_ORIGINALITY_AND_AUDIENCE_CHECK_REQUIRED");
    if(DISALLOWED_KIDS.test(pkg.narration+" "+pkg.hook))throw new Error("KIDS_SAFETY_POLICY_VIOLATION");
  }
  const claims=Array.isArray(pkg.claims)?pkg.claims:[];
  for(const claim of claims){
    if(!claim||typeof claim.text!=="string"||!claim.text.trim())throw new TypeError("INVALID_CLAIM");
    if(pkg.channel==="discovery"&&claim.type!=="opinion"&&(!Array.isArray(claim.evidence)||claim.evidence.length===0))throw new Error("DISCOVERY_CLAIM_EVIDENCE_REQUIRED");
    if(pkg.channel==="islamic"){
      if(!["quran","hadith","historical_report","scholarly_interpretation","narrator_explanation"].includes(claim.sourceType))throw new Error("ISLAMIC_CLAIM_SOURCE_TYPE_REQUIRED");
      if(!claim.reference||typeof claim.reference!=="string")throw new Error("ISLAMIC_CLAIM_REFERENCE_REQUIRED");
      if(claim.sourceType==="hadith"&&!claim.hadithGrade)throw new Error("HADITH_GRADING_REQUIRED");
    }
  }
  return Object.freeze({...pkg,scenes:Object.freeze(scenes),claims:Object.freeze(claims),estimatedDuration:scenes.reduce((n,s)=>n+s.duration,0),requiresSpecialistReview:pkg.channel!=="discovery",requiresHumanApproval:true});
}
export async function contentFingerprint(pkg) {
  const canonical=JSON.stringify({channel:pkg.channel,title:String(pkg.title||"").toLowerCase().replace(/\s+/g," ").trim(),hook:String(pkg.hook||"").toLowerCase().replace(/\s+/g," ").trim(),narration:String(pkg.narration||"").toLowerCase().replace(/\s+/g," ").trim(),scenes:(pkg.scenes||[]).map(s=>String(s.visual||"").toLowerCase().replace(/\s+/g," ").trim())});
  const bytes=new TextEncoder().encode(canonical),digest=await crypto.subtle.digest("SHA-256",bytes);
  return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
