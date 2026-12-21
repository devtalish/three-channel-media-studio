const CHANNELS = [
 {id:"ch_islamic",slug:"islamic",name:"Islamic Documentaries",category:"islamic"},
 {id:"ch_kids",slug:"kids",name:"Kids Rhymes",category:"kids"},
 {id:"ch_discovery",slug:"discovery",name:"Discovery & Motivation",category:"discovery"}
];
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
const paused=env=>env.GLOBAL_PAUSED!=="false";
async function equalSecret(a,b){
 const enc=new TextEncoder();
 const [x,y]=await Promise.all([crypto.subtle.digest("SHA-256",enc.encode(a)),crypto.subtle.digest("SHA-256",enc.encode(b))]);
 const ax=new Uint8Array(x),by=new Uint8Array(y);let diff=0;
 for(let i=0;i<ax.length;i++)diff|=ax[i]^by[i];
 return diff===0;
}
function cors(request,env){
 const origin=request.headers.get("Origin")||"";
 const allowed=(env.ALLOWED_ORIGINS||"").split(",").map(x=>x.trim()).filter(Boolean);
 const h={Vary:"Origin"};
 if(origin&&allowed.includes(origin)){h["Access-Control-Allow-Origin"]=origin;h["Access-Control-Allow-Headers"]="Authorization, Content-Type, Idempotency-Key";h["Access-Control-Allow-Methods"]="GET, POST, OPTIONS";}
 return h;
}
async function isOwner(request,env){
 const token=env.OWNER_API_TOKEN,header=request.headers.get("Authorization")||"";
 const match=header.match(/^Bearer\s+(.+)$/i);
 return Boolean(token&&match&&await equalSecret(match[1],token));
}
async function readJson(request){
 const declared=Number(request.headers.get("Content-Length")||0);
 if(declared>32768)throw new Error("BODY_TOO_LARGE");
 const raw=await request.text();if(raw.length>32768)throw new Error("BODY_TOO_LARGE");
 try{return JSON.parse(raw)}catch{throw new Error("INVALID_JSON")}
}
export default {
 async fetch(request,env){
  const url=new URL(request.url),headers=cors(request,env);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(url.pathname==="/api/health"&&request.method==="GET")return json({ok:true,service:"three-channel-media-studio-api",environment:env.APP_ENV||"unknown",productionPaused:paused(env),zeroSpendOnly:env.ZERO_SPEND_ONLY!=="false",timestamp:new Date().toISOString()},200,headers);
  if(!url.pathname.startsWith("/api/"))return json({error:"NOT_FOUND"},404,headers);
  if(!await isOwner(request,env))return json({error:"UNAUTHORIZED"},401,headers);
  try{
   if(url.pathname==="/api/channels"&&request.method==="GET"){
    if(env.DB){const r=await env.DB.prepare("SELECT id,slug,name,category,timezone,enabled,publishing_enabled FROM channels ORDER BY slug").all();return json({channels:r.results||[]},200,headers)}
    return json({channels:CHANNELS.map(c=>({...c,enabled:0,publishing_enabled:0})),database:"not_configured"},200,headers);
   }
   if(url.pathname==="/api/status"&&request.method==="GET"){
    if(!env.DB)return json({error:"DATABASE_NOT_CONFIGURED"},503,headers);
    const [jobs,quotas]=await Promise.all([
     env.DB.prepare("SELECT state,COUNT(*) AS count FROM production_jobs GROUP BY state").all(),
     env.DB.prepare("SELECT provider,state,daily_limit,daily_used,monthly_limit,monthly_used,monetary_limit FROM provider_quotas ORDER BY provider").all()
    ]);
    return json({productionPaused:paused(env),zeroSpendOnly:env.ZERO_SPEND_ONLY!=="false",jobs:jobs.results||[],quotas:quotas.results||[]},200,headers);
   }
   if(url.pathname==="/api/jobs"&&request.method==="POST"){
    if(paused(env))return json({error:"PRODUCTION_PAUSED",message:"Production is paused by default; complete setup and safety tests first."},423,headers);
    if(!env.DB)return json({error:"DATABASE_NOT_CONFIGURED"},503,headers);
    const data=await readJson(request),channel=CHANNELS.find(c=>c.slug===data.channel);
    if(!channel||typeof data.localDate!=="string"||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(data.localDate))return json({error:"INVALID_JOB_INPUT"},400,headers);
    const idem=request.headers.get("Idempotency-Key")||data.idempotencyKey;
    if(!idem||idem.length>128)return json({error:"IDEMPOTENCY_KEY_REQUIRED"},400,headers);
    const id=crypto.randomUUID();
    try{await env.DB.prepare("INSERT INTO production_jobs(id,channel_id,local_date,slot,idempotency_key,payload_json) VALUES(?,?,?,?,?,?)").bind(id,channel.id,data.localDate,data.slot||"daily",idem,JSON.stringify({requestedBy:"owner"})).run()}
    catch(error){if(/UNIQUE|constraint/i.test(String(error)))return json({error:"DUPLICATE_DAILY_SLOT"},409,headers);throw error}
    return json({id,channel:channel.slug,state:"queued"},201,headers);
   }
   return json({error:"NOT_FOUND"},404,headers);
  }catch(error){
   const status=error.message==="BODY_TOO_LARGE"?413:error.message==="INVALID_JSON"?400:500;
   return json({error:status===500?"INTERNAL_ERROR":error.message},status,headers);
  }
 }
};
