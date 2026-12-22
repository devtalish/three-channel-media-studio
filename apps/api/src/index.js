import {validateStorageMetadata} from "./storage.js";
import {validateResearchDossier,scoreResearchDossier} from "./research.js";
import {validatePrivatePublication} from "./publications.js";
import {fetchChannelAnalytics,validateAnalyticsRange} from "./analytics.js";
import {assertTransition} from "./pipeline.js";
import {createAuthorizationUrl,exchangeAuthorizationCode,refreshAccessToken,fetchAuthorizedYouTubeChannel,encryptSecret,decryptSecret,revokeGoogleToken} from "./oauth.js";
const CHANNELS=[{id:"ch_islamic",slug:"islamic",name:"Islamic Documentaries",category:"islamic"},{id:"ch_kids",slug:"kids",name:"Kids Rhymes",category:"kids"},{id:"ch_discovery",slug:"discovery",name:"Discovery & Motivation",category:"discovery"}];
const STAGES=["research","script","fact_check","specialist_review","storyboard","assets","audio","render","quality_control","human_review","private_upload","publication_review","published"];
const GATES=["script","specialist","final_video","thumbnail_metadata","publication"];
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers}});
const paused=env=>env.GLOBAL_PAUSED!=="false";
const uuid=()=>crypto.randomUUID();
async function sha256Hex(value){const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function equalSecret(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length>512||b.length>512)return false;const e=new TextEncoder();const [x,y]=await Promise.all([crypto.subtle.digest("SHA-256",e.encode(a)),crypto.subtle.digest("SHA-256",e.encode(b))]);const A=new Uint8Array(x),B=new Uint8Array(y);let d=0;for(let i=0;i<A.length;i++)d|=A[i]^B[i];return d===0}
function cors(req,env){const origin=req.headers.get("Origin")||"",allowed=(env.ALLOWED_ORIGINS||"").split(",").map(x=>x.trim()).filter(Boolean),h={Vary:"Origin"};if(origin&&allowed.includes(origin)){h["Access-Control-Allow-Origin"]=origin;h["Access-Control-Allow-Headers"]="Authorization, Content-Type, Idempotency-Key";h["Access-Control-Allow-Methods"]="GET, POST, PATCH, OPTIONS";h["Access-Control-Max-Age"]="600"}return h}
async function owner(req,env){const m=(req.headers.get("Authorization")||"").match(/^Bearer\s+(.+)$/i);return Boolean(env.OWNER_API_TOKEN&&m&&await equalSecret(m[1],env.OWNER_API_TOKEN))}
async function body(req,max=32768){const n=Number(req.headers.get("Content-Length")||0);if(n>max)throw new Error("BODY_TOO_LARGE");const s=await req.text();if(s.length>max)throw new Error("BODY_TOO_LARGE");try{const v=JSON.parse(s);if(!v||Array.isArray(v)||typeof v!=="object")throw 0;return v}catch{throw new Error("INVALID_JSON")}}
const audit=async(env,actor,action,type,id,details={})=>env.DB.prepare("INSERT INTO audit_events(id,actor,action,entity_type,entity_id,details_json) VALUES(?,?,?,?,?,?)").bind(uuid(),actor,action,type,id||null,JSON.stringify(details)).run();
const bad=(error,status=400)=>json({error},status);
export default {async fetch(req,env){
 const u=new URL(req.url),h=cors(req,env);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:h});
 if(u.pathname==="/api/health"&&req.method==="GET")return json({ok:true,service:"three-channel-media-studio-api",environment:env.APP_ENV||"unknown",productionPaused:paused(env),zeroSpendOnly:env.ZERO_SPEND_ONLY!=="false",databaseConfigured:Boolean(env.DB),storage:{mode:"ephemeral_runner_to_youtube_private",persistentMediaBucket:false,optionalArchive:"not_configured"},timestamp:new Date().toISOString()},200,h);
 if(u.pathname==="/oauth/youtube/callback"&&req.method==="GET"){
  if(!env.DB||!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.GOOGLE_REDIRECT_URI||!env.OAUTH_ENCRYPTION_KEY||!env.DASHBOARD_ORIGIN)return json({error:"YOUTUBE_OAUTH_NOT_CONFIGURED"},503,h);
  const dashboard=new URL(env.DASHBOARD_ORIGIN);if(dashboard.protocol!=="https:")return bad("DASHBOARD_ORIGIN_MUST_USE_HTTPS",500);
  const finish=(result,channel="")=>{const target=new URL("/",dashboard);target.searchParams.set("youtube",result);if(channel)target.searchParams.set("channel",channel);return Response.redirect(target.toString(),302)};
  if(u.searchParams.has("error"))return finish("cancelled");
  const state=u.searchParams.get("state")||"",code=u.searchParams.get("code")||"";
  if(state.length<32||!code)return finish("invalid_callback");
  const stateHash=await sha256Hex(state),pending=await env.DB.prepare("SELECT channel_id,expires_at FROM oauth_states WHERE state_hash=?").bind(stateHash).first();
  if(!pending||Date.parse(pending.expires_at)<Date.now())return finish("expired_state");
  await env.DB.prepare("DELETE FROM oauth_states WHERE state_hash=?").bind(stateHash).run();
  try{
   const token=await exchangeAuthorizationCode({code,clientId:env.GOOGLE_CLIENT_ID,clientSecret:env.GOOGLE_CLIENT_SECRET,redirectUri:env.GOOGLE_REDIRECT_URI});
   const channel=await fetchAuthorizedYouTubeChannel(token.access_token);
   const existing=await env.DB.prepare("SELECT refresh_token_ciphertext FROM oauth_credentials WHERE channel_id=?").bind(pending.channel_id).first();
   const refreshCipher=token.refresh_token?await encryptSecret(token.refresh_token,env.OAUTH_ENCRYPTION_KEY):existing?.refresh_token_ciphertext;
   if(!refreshCipher)throw new Error("GOOGLE_REFRESH_TOKEN_MISSING");
   const accessCipher=await encryptSecret(token.access_token,env.OAUTH_ENCRYPTION_KEY),expiresAt=new Date(Date.now()+Number(token.expires_in)*1000).toISOString();
   await env.DB.prepare("INSERT INTO oauth_credentials(channel_id,youtube_channel_id,youtube_channel_title,access_token_ciphertext,refresh_token_ciphertext,scope,access_token_expires_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(channel_id) DO UPDATE SET youtube_channel_id=excluded.youtube_channel_id,youtube_channel_title=excluded.youtube_channel_title,access_token_ciphertext=excluded.access_token_ciphertext,refresh_token_ciphertext=excluded.refresh_token_ciphertext,scope=excluded.scope,access_token_expires_at=excluded.access_token_expires_at,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')").bind(pending.channel_id,channel.channelId,channel.title,accessCipher,refreshCipher,String(token.scope||""),expiresAt).run();
   await audit(env,"owner","youtube.connected","youtube_channel",channel.channelId,{internalChannelId:pending.channel_id});
   return finish("connected",pending.channel_id);
  }catch(error){await audit(env,"owner","youtube.connection_failed","channel",pending.channel_id,{reason:String(error.message||"OAUTH_ERROR").slice(0,100)});return finish("connection_failed",pending.channel_id)}
 }
 if(!u.pathname.startsWith("/api/"))return json({error:"NOT_FOUND"},404,h);
 if(!await owner(req,env))return json({error:"UNAUTHORIZED"},401,h);
 const actor="owner";
 const known=["/api/channels","/api/status","/api/jobs","/api/ideas","/api/assets","/api/approvals","/api/claims","/api/research/validate","/api/publications/reconcile","/api/quotas","/api/audit","/api/youtube/oauth/start","/api/youtube/connections","/api/youtube/analytics","/api/youtube/access-token","/api/youtube/disconnect"].includes(u.pathname)||/^\/api\/jobs\/[a-f0-9-]+$/i.test(u.pathname)||/^\/api\/ideas\/[a-f0-9-]+\/research$/i.test(u.pathname)||/^\/api\/assets\/[a-f0-9-]+\/rights-review$/i.test(u.pathname);
 if(!known)return json({error:"NOT_FOUND"},404,h);
 if(["POST","PATCH"].includes(req.method)&&Number(req.headers.get("Content-Length")||0)>32768)return bad("BODY_TOO_LARGE",413);
 try{
  if(u.pathname==="/api/youtube/oauth/start"&&req.method==="POST"){
   const d=await body(req),channel=CHANNELS.find(x=>x.slug===d.channel);
   if(!channel)return bad("INVALID_CHANNEL");
   if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_REDIRECT_URI)return json({error:"YOUTUBE_OAUTH_NOT_CONFIGURED"},503,h);
   let authorizationUrl;try{const state=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");authorizationUrl=createAuthorizationUrl({clientId:env.GOOGLE_CLIENT_ID,redirectUri:env.GOOGLE_REDIRECT_URI,state,scopes:["https://www.googleapis.com/auth/youtube.upload","https://www.googleapis.com/auth/youtube.readonly","https://www.googleapis.com/auth/yt-analytics.readonly"]});await env.DB.prepare("DELETE FROM oauth_states WHERE expires_at<=?").bind(new Date().toISOString()).run();await env.DB.prepare("INSERT INTO oauth_states(state_hash,channel_id,expires_at) VALUES(?,?,?)").bind(await sha256Hex(state),channel.id,new Date(Date.now()+10*60*1000).toISOString()).run();return json({authorizationUrl,expiresInSeconds:600},200,h)}catch(error){return bad(error.message,400)}
  }
  if(u.pathname==="/api/youtube/connections"&&req.method==="GET"){
   const r=await env.DB.prepare("SELECT c.slug,c.name,o.youtube_channel_id,o.youtube_channel_title,o.connected_at,o.access_token_expires_at FROM channels c LEFT JOIN oauth_credentials o ON o.channel_id=c.id ORDER BY c.slug").all();return json({connections:r.results||[]},200,h)
  }
  if(u.pathname==="/api/youtube/analytics"&&req.method==="GET"){
   if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.OAUTH_ENCRYPTION_KEY)return json({error:"YOUTUBE_OAUTH_NOT_CONFIGURED"},503,h);
   const channel=CHANNELS.find(x=>x.slug===u.searchParams.get("channel")),startDate=u.searchParams.get("startDate"),endDate=u.searchParams.get("endDate");
   if(!channel)return bad("INVALID_CHANNEL");
   try{validateAnalyticsRange(startDate,endDate)}catch(error){return bad(error.message,422,h)}
   const saved=await env.DB.prepare("SELECT * FROM oauth_credentials WHERE channel_id=?").bind(channel.id).first();
   if(!saved)return bad("YOUTUBE_CHANNEL_NOT_CONNECTED",404);
   let accessToken,expiresAt=Date.parse(saved.access_token_expires_at);
   if(expiresAt>Date.now()+120000)accessToken=await decryptSecret(saved.access_token_ciphertext,env.OAUTH_ENCRYPTION_KEY);
   else{
    const refresh=await decryptSecret(saved.refresh_token_ciphertext,env.OAUTH_ENCRYPTION_KEY),token=await refreshAccessToken({refreshToken:refresh,clientId:env.GOOGLE_CLIENT_ID,clientSecret:env.GOOGLE_CLIENT_SECRET});
    accessToken=token.access_token;expiresAt=Date.now()+Number(token.expires_in)*1000;
    await env.DB.prepare("UPDATE oauth_credentials SET access_token_ciphertext=?,access_token_expires_at=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE channel_id=?").bind(await encryptSecret(accessToken,env.OAUTH_ENCRYPTION_KEY),new Date(expiresAt).toISOString(),channel.id).run();
   }
   let metrics;try{metrics=await fetchChannelAnalytics({accessToken,startDate,endDate})}catch(error){return json({error:error.message||"ANALYTICS_FETCH_FAILED"},502,h)}
   let stored=0;
   for(const item of metrics){
    const publication=await env.DB.prepare("SELECT id FROM publications WHERE youtube_video_id=? AND channel_id=?").bind(item.videoId,channel.id).first();
    if(!publication)continue;
    await env.DB.prepare("INSERT INTO analytics_snapshots(id,publication_id,observed_at,window_start,window_end,metrics_json,source) VALUES(?,?,?,?,?,?,?)").bind(uuid(),publication.id,new Date().toISOString(),startDate,endDate,JSON.stringify(item),"youtube_analytics").run();stored++;
   }
   await audit(env,actor,"youtube.analytics_synced","channel",channel.id,{rows:metrics.length,stored,startDate,endDate});
   return json({channel:channel.slug,startDate,endDate,metrics,stored},200,h)
  }
  if(u.pathname==="/api/youtube/access-token"&&req.method==="POST"){
   if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_CLIENT_SECRET||!env.OAUTH_ENCRYPTION_KEY)return json({error:"YOUTUBE_OAUTH_NOT_CONFIGURED"},503,h);
   const d=await body(req),channel=CHANNELS.find(x=>x.slug===d.channel);if(!channel)return bad("INVALID_CHANNEL");
   const saved=await env.DB.prepare("SELECT * FROM oauth_credentials WHERE channel_id=?").bind(channel.id).first();if(!saved)return bad("YOUTUBE_CHANNEL_NOT_CONNECTED",404);
   let accessToken,expiresAt=Date.parse(saved.access_token_expires_at);
   if(expiresAt>Date.now()+120000){accessToken=await decryptSecret(saved.access_token_ciphertext,env.OAUTH_ENCRYPTION_KEY)}
   else{
    const refresh=await decryptSecret(saved.refresh_token_ciphertext,env.OAUTH_ENCRYPTION_KEY),token=await refreshAccessToken({refreshToken:refresh,clientId:env.GOOGLE_CLIENT_ID,clientSecret:env.GOOGLE_CLIENT_SECRET});
    accessToken=token.access_token;expiresAt=Date.now()+Number(token.expires_in)*1000;
    await env.DB.prepare("UPDATE oauth_credentials SET access_token_ciphertext=?,access_token_expires_at=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE channel_id=?").bind(await encryptSecret(accessToken,env.OAUTH_ENCRYPTION_KEY),new Date(expiresAt).toISOString(),channel.id).run();
   }
   return json({accessToken,expiresAt:new Date(expiresAt).toISOString(),youtubeChannelId:saved.youtube_channel_id,youtubeChannelTitle:saved.youtube_channel_title},200,h)
  }
  if(u.pathname==="/api/youtube/disconnect"&&req.method==="POST"){
   const d=await body(req),channel=CHANNELS.find(x=>x.slug===d.channel);if(!channel)return bad("INVALID_CHANNEL");
   const saved=await env.DB.prepare("SELECT refresh_token_ciphertext FROM oauth_credentials WHERE channel_id=?").bind(channel.id).first();let revoked=false;if(saved?.refresh_token_ciphertext&&env.OAUTH_ENCRYPTION_KEY){try{revoked=await revokeGoogleToken(await decryptSecret(saved.refresh_token_ciphertext,env.OAUTH_ENCRYPTION_KEY))}catch{revoked=false}}await env.DB.prepare("DELETE FROM oauth_credentials WHERE channel_id=?").bind(channel.id).run();await audit(env,actor,"youtube.disconnected","channel",channel.id,{revoked});return json({channel:d.channel,connected:false,revocationRequested:revoked},200,h)
  }
  if(u.pathname==="/api/channels"&&req.method==="GET"){if(!env.DB)return json({channels:CHANNELS.map(c=>({...c,timezone:"Asia/Karachi",enabled:0,publishing_enabled:0})),database:"not_configured"},200,h);const r=await env.DB.prepare("SELECT id,slug,name,category,timezone,enabled,publishing_enabled FROM channels ORDER BY slug").all();return json({channels:r.results||[]},200,h)}
  if(u.pathname==="/api/jobs"&&req.method==="POST"&&paused(env))return json({error:"PRODUCTION_PAUSED",message:"Production is paused by default."},423,h);
  if(u.pathname==="/api/research/validate"&&req.method==="POST"){
   const d=await body(req,65536);
   try{const dossier=validateResearchDossier(d);return json({valid:true,score:scoreResearchDossier(d),dossier},200,h)}
   catch(error){return bad(error.message||"INVALID_RESEARCH_DOSSIER",422,h)}
  }
 if(!env.DB)return json({error:"DATABASE_NOT_CONFIGURED"},503,h);
  if(u.pathname==="/api/publications/reconcile"&&req.method==="POST"){
   let publication;try{publication=validatePrivatePublication(await body(req))}catch(error){return bad(error.message||"INVALID_PUBLICATION",422,h)}
   const job=await env.DB.prepare("SELECT j.id,j.stage,j.channel_id,c.slug channel FROM production_jobs j JOIN channels c ON c.id=j.channel_id WHERE j.id=?").bind(publication.jobId).first();
   if(!job)return bad("JOB_NOT_FOUND",404);
   if(job.channel!==publication.channel)return bad("PUBLICATION_CHANNEL_MISMATCH",409);
   if(!["private_upload","publication_review"].includes(job.stage))return bad("JOB_NOT_READY_FOR_PRIVATE_RECONCILIATION",409);
   const existing=await env.DB.prepare("SELECT id,youtube_video_id FROM publications WHERE job_id=? OR youtube_video_id=?").bind(job.id,publication.videoId).first();
   if(existing){
    if(existing.id&&existing.youtube_video_id===publication.videoId)return json({reconciled:true,idempotent:true,publicationId:existing.id,videoId:publication.videoId,privacyStatus:"private"},200,h);
    return bad("PUBLICATION_CONFLICT_REQUIRES_MANUAL_REVIEW",409);
   }
   const id=uuid();
   await env.DB.prepare("INSERT INTO publications(id,job_id,channel_id,youtube_video_id,privacy_status,made_for_kids,title,description,status,snapshot_json) VALUES(?,?,?,?,?,?,?,?,?,?)").bind(id,job.id,job.channel_id,publication.videoId,"private",publication.madeForKids?1:0,publication.title,publication.description,"uploaded_private",JSON.stringify({reconciledAt:new Date().toISOString()})).run();
   await env.DB.prepare("UPDATE production_jobs SET stage='publication_review',state='needs_review',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(job.id).run();
   await audit(env,actor,"youtube.private_upload_reconciled","publication",id,{jobId:job.id,channel:job.channel,videoId:publication.videoId});
   return json({reconciled:true,idempotent:false,publicationId:id,videoId:publication.videoId,privacyStatus:"private",requiresHumanReview:true},201,h)
  }
  if(u.pathname==="/api/status"&&req.method==="GET"){
   const [jobs,quotas,pending]=await Promise.all([env.DB.prepare("SELECT state,COUNT(*) count FROM production_jobs GROUP BY state").all(),env.DB.prepare("SELECT provider,state,daily_limit,daily_used,monthly_limit,monthly_used,monetary_limit FROM provider_quotas ORDER BY provider").all(),env.DB.prepare("SELECT COUNT(*) count FROM approvals WHERE decision='changes_requested'").first()]);
   return json({productionPaused:paused(env),zeroSpendOnly:env.ZERO_SPEND_ONLY!=="false",jobs:jobs.results||[],quotas:quotas.results||[],changesRequested:pending?.count||0},200,h)
  }
  if(u.pathname==="/api/jobs"&&req.method==="GET"){
   const limit=Math.min(Math.max(Number(u.searchParams.get("limit")||50),1),100),channel=u.searchParams.get("channel");
   const q=channel?env.DB.prepare("SELECT j.*,c.slug channel FROM production_jobs j JOIN channels c ON c.id=j.channel_id WHERE c.slug=? ORDER BY j.created_at DESC LIMIT ?").bind(channel,limit):env.DB.prepare("SELECT j.*,c.slug channel FROM production_jobs j JOIN channels c ON c.id=j.channel_id ORDER BY j.created_at DESC LIMIT ?").bind(limit);
   const r=await q.all();return json({jobs:r.results||[]},200,h)
  }
  if(u.pathname==="/api/jobs"&&req.method==="POST"){
   if(paused(env))return json({error:"PRODUCTION_PAUSED",message:"Production is paused by default."},423,h);
   const d=await body(req),c=CHANNELS.find(x=>x.slug===d.channel),date=d.localDate;
   if(!c||typeof date!=="string"||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)||Number.isNaN(Date.parse(date+"T00:00:00Z")))return bad("INVALID_JOB_INPUT");
   const key=req.headers.get("Idempotency-Key")||d.idempotencyKey;if(typeof key!=="string"||key.length<8||key.length>128)return bad("IDEMPOTENCY_KEY_REQUIRED");
   const id=uuid();try{await env.DB.prepare("INSERT INTO production_jobs(id,channel_id,local_date,slot,idempotency_key,payload_json) VALUES(?,?,?,?,?,?)").bind(id,c.id,date,d.slot||"daily",key,JSON.stringify({requestedBy:actor})).run()}catch(e){if(/UNIQUE|constraint/i.test(String(e)))return bad("DUPLICATE_DAILY_SLOT",409);throw e}
   await audit(env,actor,"job.created","production_job",id,{channel:c.slug,localDate:date});return json({id,channel:c.slug,state:"queued"},201,h)
  }
  const jobMatch=u.pathname.match(/^\/api\/jobs\/([a-f0-9-]+)$/i);
  if(jobMatch&&req.method==="GET"){const r=await env.DB.prepare("SELECT j.*,c.slug channel FROM production_jobs j JOIN channels c ON c.id=j.channel_id WHERE j.id=?").bind(jobMatch[1]).first();if(!r)return bad("JOB_NOT_FOUND",404);const [arts,claims,approvals]=await Promise.all([env.DB.prepare("SELECT * FROM artifacts WHERE job_id=? ORDER BY created_at").bind(r.id).all(),env.DB.prepare("SELECT * FROM claims WHERE job_id=?").bind(r.id).all(),env.DB.prepare("SELECT * FROM approvals WHERE job_id=? ORDER BY created_at").bind(r.id).all()]);return json({job:r,artifacts:arts.results||[],claims:claims.results||[],approvals:approvals.results||[]},200,h)}
  if(jobMatch&&req.method==="PATCH"){
   const d=await body(req,8192),id=jobMatch[1],job=await env.DB.prepare("SELECT * FROM production_jobs WHERE id=?").bind(id).first();if(!job)return bad("JOB_NOT_FOUND",404);
   if(d.stage&&!STAGES.includes(d.stage))return bad("INVALID_STAGE");
   if(d.state&&!["queued","running","paused","failed","completed","needs_review"].includes(d.state))return bad("INVALID_STATE");
   if(d.stage&&d.stage!==job.stage){
    const channel=(await env.DB.prepare("SELECT slug FROM channels WHERE id=?").bind(job.channel_id).first())?.slug;
    const prior=await env.DB.prepare("SELECT gate,decision FROM approvals WHERE job_id=?").bind(id).all();
    const approvals=(prior.results||[]).filter(x=>x.decision==="approved").map(x=>x.gate);
    const rights=await env.DB.prepare("SELECT COUNT(*) total,SUM(CASE WHEN ar.status='approved' THEN 1 ELSE 0 END) approved FROM artifacts a LEFT JOIN asset_rights ar ON ar.artifact_id=a.id WHERE a.job_id=?").bind(id).first();
    const rightsCleared=Boolean(rights?.total)&&(rights.approved||0)===rights.total;
    try{assertTransition({from:job.stage,to:d.stage,channel,approvals,rightsCleared,globalPaused:paused(env)})}catch(e){return bad(e.message,409)}
   }
   const state=d.state||job.state,stage=d.stage||job.stage;
   if(["completed"].includes(state)&&stage!=="published")return bad("CANNOT_COMPLETE_BEFORE_PUBLICATION");
   await env.DB.prepare("UPDATE production_jobs SET state=?,stage=?,error_code=?,error_message=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(state,stage,d.errorCode||null,d.errorMessage||null,id).run();
   await audit(env,actor,"job.updated","production_job",id,{state,stage});return json({id,state,stage},200,h)
  }
  const researchMatch=u.pathname.match(/^\/api\/ideas\/([a-f0-9-]+)\/research$/i);
  if(researchMatch&&req.method==="POST"){
   const d=await body(req,32768);let dossier;
   try{dossier=validateResearchDossier(d)}catch(error){return bad(error.message||"INVALID_RESEARCH_DOSSIER",422,h)}
   const idea=await env.DB.prepare("SELECT i.id,c.slug channel FROM ideas i JOIN channels c ON c.id=i.channel_id WHERE i.id=?").bind(researchMatch[1]).first();
   if(!idea)return bad("IDEA_NOT_FOUND",404);
   if(idea.channel!==dossier.channel)return bad("RESEARCH_CHANNEL_MISMATCH",409);
   const score=scoreResearchDossier(dossier);
   await env.DB.prepare("UPDATE ideas SET research_json=?,score=?,status='researched',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?").bind(JSON.stringify(dossier),score,idea.id).run();
   await audit(env,actor,"idea.research_saved","idea",idea.id,{channel:idea.channel,score,claimCount:dossier.claimCount,evidenceCount:dossier.evidenceCount});
   return json({ideaId:idea.id,status:"researched",score,claimCount:dossier.claimCount,evidenceCount:dossier.evidenceCount,requiresHumanReview:true},200,h)
  }
  if(u.pathname==="/api/ideas"&&req.method==="GET"){
   const channel=u.searchParams.get("channel"),q=channel?env.DB.prepare("SELECT i.*,c.slug channel FROM ideas i JOIN channels c ON c.id=i.channel_id WHERE c.slug=? ORDER BY i.created_at DESC LIMIT 100").bind(channel):env.DB.prepare("SELECT i.*,c.slug channel FROM ideas i JOIN channels c ON c.id=i.channel_id ORDER BY i.created_at DESC LIMIT 100"),r=await q.all();return json({ideas:r.results||[]},200,h)
  }
  if(u.pathname==="/api/ideas"&&req.method==="POST"){
   const d=await body(req),c=CHANNELS.find(x=>x.slug===d.channel);if(!c||typeof d.title!=="string"||!d.title.trim()||d.title.length>240)return bad("INVALID_IDEA");
   const id=uuid(),key=String(d.idempotencyKey||"").slice(0,128);try{await env.DB.prepare("INSERT INTO ideas(id,channel_id,title,thesis,idempotency_key) VALUES(?,?,?,?,?)").bind(id,c.id,d.title.trim(),String(d.thesis||"").slice(0,2000),key||null).run()}catch(e){if(/UNIQUE|constraint/i.test(String(e)))return bad("DUPLICATE_IDEA",409);throw e}
   await audit(env,actor,"idea.created","idea",id,{channel:c.slug});return json({id,channel:c.slug,status:"proposed"},201,h)
  }
  if(u.pathname==="/api/assets"&&req.method==="POST"){
   const d=await body(req),job=await env.DB.prepare("SELECT id,channel_id FROM production_jobs WHERE id=?").bind(d.jobId).first();if(!job)return bad("JOB_NOT_FOUND");
   if(typeof d.kind!=="string"||!/^[a-z][a-z0-9_-]{1,40}$/i.test(d.kind))return bad("INVALID_ASSET_MANIFEST");
   let storage;try{storage=validateStorageMetadata({mode:d.storageMode||"ephemeral",ref:d.storageRef??null})}catch{return bad("INVALID_STORAGE_METADATA")}
   if(!Number.isSafeInteger(d.bytes)||d.bytes<1||d.bytes>500000000||typeof d.mimeType!=="string"||d.mimeType.length>120)return bad("INVALID_ASSET_METADATA");
   const id=uuid(),rights=d.rights&&typeof d.rights==="object"?d.rights:{},commercial=rights.commercialUse===true?1:0,status="unknown";
   await env.DB.prepare("INSERT INTO artifacts(id,job_id,channel_id,kind,storage_mode,storage_ref,content_hash,mime_type,bytes,metadata_json) VALUES(?,?,?,?,?,?,?,?,?,?)").bind(id,job.id,job.channel_id,d.kind,storage.storageMode,storage.storageRef,String(d.sha256||"").slice(0,128),d.mimeType,d.bytes,JSON.stringify({durableStorage:storage.durable,retention:storage.durable?"youtube_account":"runner_job_lifetime",manifestOnly:true})).run();
   await env.DB.prepare("INSERT INTO asset_rights(id,artifact_id,creator,provider,source_url,license_name,license_url,commercial_use,attribution_required,proof_reference,status) VALUES(?,?,?,?,?,?,?,?,?,?,?)").bind(uuid(),id,String(rights.creator||"").slice(0,200),String(rights.provider||"").slice(0,120),String(rights.sourceUrl||"").slice(0,1000),String(rights.licenseName||"").slice(0,200),String(rights.licenseUrl||"").slice(0,1000),commercial,rights.attributionRequired===true?1:0,String(rights.proofReference||"").slice(0,1000),status).run();
   await audit(env,actor,"asset.manifest_created","artifact",id,{jobId:job.id,rightsStatus:status,storageMode:storage.storageMode});return json({id,jobId:job.id,rightsStatus:status,storageMode:storage.storageMode,durableStorage:storage.durable,note:"Media files are processed on an ephemeral GitHub-hosted runner and the final video is uploaded directly to YouTube as private. D1 stores metadata only."},201,h)
  }
  if(u.pathname==="/api/approvals"&&req.method==="POST"){
   const d=await body(req),job=await env.DB.prepare("SELECT * FROM production_jobs WHERE id=?").bind(d.jobId).first();
   if(!job)return bad("JOB_NOT_FOUND",404);if(!GATES.includes(d.gate)||!["approved","rejected","changes_requested"].includes(d.decision))return bad("INVALID_APPROVAL");
   if(d.gate==="publication"&&d.decision==="approved"){
    if(paused(env))return json({error:"PRODUCTION_PAUSED"},423,h);
    const required=job.channel_id==="ch_discovery"?["script","final_video","thumbnail_metadata"]:["script","specialist","final_video","thumbnail_metadata"];
    const prior=await env.DB.prepare("SELECT gate,decision FROM approvals WHERE job_id=?").bind(job.id).all();
    const approved=new Set((prior.results||[]).filter(x=>x.decision==="approved").map(x=>x.gate));
    if(required.some(g=>!approved.has(g)))return json({error:"REQUIRED_APPROVALS_MISSING",required},409,h);
    const rights=await env.DB.prepare("SELECT COUNT(*) count FROM asset_rights ar JOIN artifacts a ON a.id=ar.artifact_id WHERE a.job_id=? AND ar.status<>'approved'").bind(job.id).first();
    const assetCheck=await env.DB.prepare("SELECT COUNT(*) total,SUM(CASE WHEN ar.status='approved' THEN 1 ELSE 0 END) approved FROM artifacts a LEFT JOIN asset_rights ar ON ar.artifact_id=a.id WHERE a.job_id=?").bind(job.id).first();
    if(!assetCheck?.total||(assetCheck.approved||0)!==assetCheck.total)return json({error:"ASSET_RIGHTS_NOT_CLEARED"},409,h);
   }
   const id=uuid();await env.DB.prepare("INSERT INTO approvals(id,job_id,artifact_id,gate,decision,reviewer,notes) VALUES(?,?,?,?,?,?,?)").bind(id,job.id,d.artifactId||null,d.gate,d.decision,actor,String(d.notes||"").slice(0,2000)).run();
   await audit(env,actor,"approval."+d.decision,"approval",id,{jobId:job.id,gate:d.gate});return json({id,jobId:job.id,gate:d.gate,decision:d.decision},201,h)
  }
  const rightsMatch=u.pathname.match(/^\/api\/assets\/([a-f0-9-]+)\/rights-review$/i);
  if(rightsMatch&&req.method==="POST"){
   const d=await body(req),decision=d.decision,artifact=await env.DB.prepare("SELECT id FROM artifacts WHERE id=?").bind(rightsMatch[1]).first();if(!artifact)return bad("ASSET_NOT_FOUND",404);
   if(!["approved","rejected"].includes(decision)||typeof d.reviewer!=="string"||!d.reviewer.trim())return bad("INVALID_RIGHTS_REVIEW");
   if(decision==="approved"){
    const r=await env.DB.prepare("SELECT license_name,license_url,source_url,commercial_use,proof_reference FROM asset_rights WHERE artifact_id=?").bind(artifact.id).first();
    if(!r||!r.license_name||!r.commercial_use||!r.proof_reference)return bad("RIGHTS_EVIDENCE_INCOMPLETE",409);
   }
   await env.DB.prepare("UPDATE asset_rights SET status=?,reviewed_by=?,reviewed_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE artifact_id=?").bind(decision,d.reviewer.trim().slice(0,120),artifact.id).run();
   await audit(env,actor,"asset.rights_reviewed","artifact",artifact.id,{decision,reviewer:d.reviewer.trim()});return json({artifactId:artifact.id,decision},200,h)
  }
  if(u.pathname==="/api/claims"&&req.method==="POST"){
   const d=await body(req),job=await env.DB.prepare("SELECT id FROM production_jobs WHERE id=?").bind(d.jobId).first();if(!job)return bad("JOB_NOT_FOUND",404);
   if(typeof d.claim!=="string"||!d.claim.trim()||d.claim.length>4000)return bad("INVALID_CLAIM");
   const status=["supported","contradicted","uncertain","opinion","not_checked"].includes(d.status)?d.status:"not_checked",evidence=Array.isArray(d.evidence)?d.evidence.slice(0,20):[];
   const id=uuid();await env.DB.prepare("INSERT INTO claims(id,job_id,claim_text,claim_type,status,evidence_json) VALUES(?,?,?,?,?,?)").bind(id,job.id,d.claim.trim(),d.type||"fact",status,JSON.stringify(evidence)).run();await audit(env,actor,"claim.recorded","claim",id,{jobId:job.id,status});return json({id,status},201,h)
  }
  if(u.pathname==="/api/quotas"&&req.method==="GET"){const r=await env.DB.prepare("SELECT * FROM provider_quotas ORDER BY provider").all();return json({quotas:r.results||[]},200,h)}
  if(u.pathname==="/api/quotas"&&req.method==="POST"){
   const d=await body(req);if(typeof d.provider!=="string"||!/^[a-z0-9_-]{2,64}$/i.test(d.provider))return bad("INVALID_PROVIDER");
   const state=["disabled","free_tier_enabled","paid_enabled_by_owner","quota_paused","unhealthy"].includes(d.state)?d.state:"disabled";
   if(env.ZERO_SPEND_ONLY!=="false"&&state==="paid_enabled_by_owner")return json({error:"PAID_PROVIDER_BLOCKED_IN_ZERO_SPEND_MODE"},423,h);
   for(const k of ["dailyLimit","monthlyLimit","monetaryLimit"])if(d[k]!==undefined&&(!Number.isFinite(d[k])||d[k]<0))return bad("INVALID_QUOTA_LIMIT");
   await env.DB.prepare("INSERT INTO provider_quotas(provider,state,daily_limit,monthly_limit,monetary_limit) VALUES(?,?,?,?,?) ON CONFLICT(provider) DO UPDATE SET state=excluded.state,daily_limit=excluded.daily_limit,monthly_limit=excluded.monthly_limit,monetary_limit=excluded.monetary_limit,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')").bind(d.provider,state,d.dailyLimit??0,d.monthlyLimit??0,d.monetaryLimit??0).run();await audit(env,actor,"quota.configured","provider",d.provider,{state});return json({provider:d.provider,state},200,h)
  }
  if(u.pathname==="/api/audit"&&req.method==="GET"){const limit=Math.min(Math.max(Number(u.searchParams.get("limit")||50),1),100),r=await env.DB.prepare("SELECT * FROM audit_events ORDER BY created_at DESC LIMIT ?").bind(limit).all();return json({events:r.results||[]},200,h)}
  return json({error:"NOT_FOUND"},404,h)
 }catch(e){const s=e.message==="BODY_TOO_LARGE"?413:e.message==="INVALID_JSON"?400:500;return json({error:s===500?"INTERNAL_ERROR":e.message},s,h)}
}};
