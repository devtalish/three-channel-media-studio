import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
const jobId="123e4567-e89b-12d3-a456-426614174000";
function mockDb({stage="private_upload",channel="discovery",existing=null}={}) {
  const state={publication:existing,jobStage:stage,updates:[]};
  return {state,prepare(sql){return {bind(...args){return {
    async first(){
      if(sql.includes("FROM production_jobs j JOIN channels"))return {id:jobId,stage:state.jobStage,channel_id:"ch_"+channel,channel};
      if(sql.includes("FROM publications WHERE job_id"))return state.publication;
      return null;
    },
    async run(){
      if(sql.startsWith("INSERT INTO publications"))state.publication={id:args[0],youtube_video_id:args[3]};
      if(sql.startsWith("UPDATE production_jobs")){state.jobStage="publication_review";state.updates.push("job");}
      if(sql.startsWith("INSERT INTO audit_events"))state.updates.push("audit");
      return {success:true};
    }
  }}}}};
}
const envFor=db=>({APP_ENV:"test",GLOBAL_PAUSED:"true",ZERO_SPEND_ONLY:"true",ALLOWED_ORIGINS:"https://studio.example",OWNER_API_TOKEN:"test-secret",DB:db});
const send=(body,env)=>worker.fetch(new Request("https://worker.example/api/publications/reconcile",{method:"POST",headers:{"Authorization":"Bearer test-secret","Content-Type":"application/json"},body:JSON.stringify(body)}),env);
const payload={jobId,channel:"discovery",videoId:"abcdefghijk",privacyStatus:"private",madeForKids:false,title:"Private documentary test",description:""};
test("reconciles a private upload and moves job to publication review",async()=>{const db=mockDb(),r=await send(payload,envFor(db));assert.equal(r.status,201);const b=await r.json();assert.equal(b.reconciled,true);assert.equal(b.requiresHumanReview,true);assert.equal(db.state.jobStage,"publication_review");assert.ok(db.state.publication.youtube_video_id==="abcdefghijk")});
test("reconciliation is idempotent for the same job and video",async()=>{const db=mockDb({stage:"publication_review",existing:{id:"pub-1",youtube_video_id:"abcdefghijk"}}),r=await send(payload,envFor(db));assert.equal(r.status,200);assert.equal((await r.json()).idempotent,true)});
test("rejects a conflicting video ID for an already reconciled job",async()=>{const db=mockDb({stage:"publication_review",existing:{id:"pub-1",youtube_video_id:"zzzzzzzzzzz"}}),r=await send(payload,envFor(db));assert.equal(r.status,409);assert.equal((await r.json()).error,"PUBLICATION_CONFLICT_REQUIRES_MANUAL_REVIEW")});
test("rejects jobs that have not reached private upload",async()=>{const db=mockDb({stage:"render"}),r=await send(payload,envFor(db));assert.equal(r.status,409);assert.equal((await r.json()).error,"JOB_NOT_READY_FOR_PRIVATE_RECONCILIATION")});
test("rejects public uploads even when the job is eligible",async()=>{const db=mockDb(),r=await send({...payload,privacyStatus:"public"},envFor(db));assert.equal(r.status,422);assert.equal((await r.json()).error,"PRIVATE_UPLOADS_ONLY")});
