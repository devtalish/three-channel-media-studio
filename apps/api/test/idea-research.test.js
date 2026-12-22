import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
const ideaId="123e4567-e89b-12d3-a456-426614174000";
function dbFor(channel="discovery"){const state={saved:null,score:null,audited:false};return {state,prepare(sql){return {bind(...args){return {
  async first(){if(sql.includes("FROM ideas i JOIN channels"))return {id:ideaId,channel};return null},
  async run(){if(sql.startsWith("UPDATE ideas SET research_json")){state.saved=args[0];state.score=args[1]}if(sql.startsWith("INSERT INTO audit_events"))state.audited=true;return {success:true}}
}}}}}}
const dossier={channel:"discovery",title:"Urban trees and heat",thesis:"A sourced explanation of urban heat and tree cover.",claims:[{text:"Tree cover can reduce local surface temperatures.",type:"fact",evidence:[{url:"https://www.epa.gov/heatislands",title:"Heat Island Cooling",publisher:"US EPA",excerpt:"Trees shade and cool cities."},{url:"https://www.nature.com/articles/example",title:"Urban vegetation study",publisher:"Nature",excerpt:"Independent research on urban temperatures."}]}]};
const envFor=DB=>({APP_ENV:"test",GLOBAL_PAUSED:"true",ZERO_SPEND_ONLY:"true",ALLOWED_ORIGINS:"https://studio.example",OWNER_API_TOKEN:"test-secret",DB});
test("stores a validated research dossier and marks idea researched",async()=>{const DB=dbFor(),r=await worker.fetch(new Request("https://worker.example/api/ideas/"+ideaId+"/research",{method:"POST",headers:{"Authorization":"Bearer test-secret","Content-Type":"application/json"},body:JSON.stringify(dossier)}),envFor(DB));assert.equal(r.status,200);const b=await r.json();assert.equal(b.status,"researched");assert.equal(b.requiresHumanReview,true);assert.ok(DB.state.saved);assert.ok(DB.state.score>0);assert.equal(DB.state.audited,true)});
test("prevents saving a dossier for a different channel",async()=>{const DB=dbFor("kids"),r=await worker.fetch(new Request("https://worker.example/api/ideas/"+ideaId+"/research",{method:"POST",headers:{"Authorization":"Bearer test-secret","Content-Type":"application/json"},body:JSON.stringify(dossier)}),envFor(DB));assert.equal(r.status,409);assert.equal((await r.json()).error,"RESEARCH_CHANNEL_MISMATCH")});
