import test from "node:test";
import assert from "node:assert/strict";
import {productionPlan,assertTransition,quotaAllows,assertZeroSpend} from "../src/pipeline.js";
import {validateStorageMetadata,storagePolicy} from "../src/storage.js";
import {providerEnabled,createProviderRegistry} from "../src/providers.js";
import {validateVideoMetadata,beginResumableUpload,uploadVideoResumable} from "../src/youtube.js";
import {mkdtemp,writeFile,rm} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
const job="123e4567-e89b-12d3-a456-426614174000";
test("production plan is channel-specific, private and human-gated",()=>{const p=productionPlan("kids","2026-12-21");assert.equal(p.privacy,"private");assert.equal(p.requiresHumanApproval,true);assert.throws(()=>productionPlan("unknown","2026-12-21"))});
test("publishing transition requires pause off, every gate and cleared rights",()=>{const base={from:"publication_review",to:"published",channel:"kids",approvals:["script","specialist","final_video","thumbnail_metadata","publication"],rightsCleared:true,globalPaused:false};assert.equal(assertTransition(base),true);assert.throws(()=>assertTransition({...base,globalPaused:true}),/PRODUCTION_PAUSED/);assert.throws(()=>assertTransition({...base,rightsCleared:false}),/ASSET_RIGHTS_NOT_CLEARED/);assert.throws(()=>assertTransition({...base,approvals:[]}),/REQUIRED_APPROVALS_MISSING/)});
test("quota check fails closed and blocks paid providers in zero-spend mode",()=>{assert.equal(quotaAllows({state:"free_tier_enabled",dailyLimit:5,dailyUsed:4,monthlyLimit:20,monthlyUsed:4,estimatedUnits:1,monetaryLimit:0,estimatedCost:0}),true);assert.equal(quotaAllows({state:"free_tier_enabled",dailyLimit:5,dailyUsed:5,monthlyLimit:20,monthlyUsed:4,estimatedUnits:1,monetaryLimit:0,estimatedCost:0}),false);assert.equal(quotaAllows({state:"paid_enabled_by_owner",dailyLimit:5,monthlyLimit:20,monetaryLimit:5,zeroSpendOnly:true}),false);assert.throws(()=>assertZeroSpend({GLOBAL_PAUSED:"true"}),/PRODUCTION_PAUSED/)});
test("storage metadata supports ephemeral processing and private YouTube destinations only",()=>{assert.deepEqual(validateStorageMetadata(),{storageMode:"ephemeral",storageRef:null,durable:false});assert.deepEqual(validateStorageMetadata({mode:"youtube_private",ref:"abcdefghijk"}),{storageMode:"youtube_private",storageRef:"abcdefghijk",durable:true});assert.throws(()=>validateStorageMetadata({mode:"ephemeral",ref:"somewhere"}),/EPHEMERAL_STORAGE_CANNOT_HAVE_REFERENCE/);assert.throws(()=>validateStorageMetadata({mode:"youtube_private",ref:"bad"}),/INVALID_YOUTUBE_VIDEO_REFERENCE/);assert.throws(()=>validateStorageMetadata({mode:"r2"}),/UNSUPPORTED_STORAGE_MODE/);assert.equal(storagePolicy().persistentMediaBucket,false);assert.equal(storagePolicy().intermediateRetention,"runner_job_lifetime")});
test("provider registry requires explicitly verified free-tier provider and quota",async()=>{assert.equal(providerEnabled({enabled:true,state:"free_tier_enabled",verifiedFreeTier:true}),true);const registry=createProviderRegistry({adapters:{mock:{generate:async x=>({ok:x})}}});await assert.rejects(()=>registry.generate("mock",{x:1},{config:{enabled:false,state:"disabled"}}),/PROVIDER_NOT_ENABLED/);assert.deepEqual(await registry.generate("mock",{x:1},{config:{enabled:true,state:"free_tier_enabled",verifiedFreeTier:true},quota:{dailyLimit:3,dailyUsed:0,monthlyLimit:10,monthlyUsed:0,monetaryLimit:0},units:1}),{ok:{x:1}})});
test("YouTube metadata defaults private and requires Made for Kids declaration",()=>{const m=validateVideoMetadata({title:"Test",description:"",madeForKids:true});assert.equal(m.status.privacyStatus,"private");assert.equal(m.status.selfDeclaredMadeForKids,true);assert.throws(()=>validateVideoMetadata({title:"Test"}),/MADE_FOR_KIDS_FLAG_REQUIRED/);assert.throws(()=>validateVideoMetadata({title:"Test",madeForKids:false,privacyStatus:"public"}),/PUBLICATION_APPROVAL_REQUIRED/)});
test("YouTube resumable session validates credentials and URL",async()=>{await assert.rejects(()=>beginResumableUpload({metadata:{title:"Test",madeForKids:false},contentType:"video/mp4",contentLength:100}),/YOUTUBE_AUTH_REQUIRED/);const r=await beginResumableUpload({accessToken:"token",metadata:{title:"Test",madeForKids:true},contentType:"video/mp4",contentLength:100,fetchImpl:async()=>new Response(null,{status:200,headers:{Location:"https://www.googleapis.com/upload/youtube/v3/videos?upload_id=mock"}})});assert.match(r.uploadUrl,/upload_id=mock/)});

test("YouTube uploader streams a local file in bounded resumable chunks",async()=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),"yt-upload-test-")),file=path.join(dir,"sample.mp4"),calls=[];
 try{
  await writeFile(file,Buffer.alloc(300000,7));
  const fetchImpl=async(url,options={})=>{
   calls.push({url,method:options.method,range:options.headers?.["Content-Range"]||null,length:options.headers?.["Content-Length"]||null});
   if(options.method==="POST")return {ok:true,headers:new Headers({Location:"https://www.googleapis.com/upload/youtube/v3/videos?upload_id=mock"})};
   if(options.headers["Content-Range"].startsWith("bytes 0-"))return {status:308,ok:false};
   return {status:201,ok:true,json:async()=>({id:"abcdefghijk"})};
  };
  const result=await uploadVideoResumable({accessToken:"test-token",filePath:file,metadata:{title:"Test upload",madeForKids:false},chunkSize:256*1024,fetchImpl});
  assert.equal(result.videoId,"abcdefghijk");assert.equal(result.bytesUploaded,300000);assert.equal(result.privacyStatus,"private");
  assert.equal(calls.length,3);assert.equal(calls[1].range,"bytes 0-262143/300000");assert.equal(calls[2].range,"bytes 262144-299999/300000");
 }finally{await rm(dir,{recursive:true,force:true})}
});
