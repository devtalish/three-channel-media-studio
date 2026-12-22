import test from "node:test";
import assert from "node:assert/strict";
import {validatePrivatePublication} from "../src/publications.js";
const base={jobId:"123e4567-e89b-12d3-a456-426614174000",channel:"discovery",videoId:"abcdefghijk",privacyStatus:"private",madeForKids:false,title:"Private test",description:""};
test("accepts a private discovery upload",()=>{assert.equal(validatePrivatePublication(base).privacyStatus,"private")});
test("rejects public or unlisted publication",()=>{assert.throws(()=>validatePrivatePublication({...base,privacyStatus:"public"}),/PRIVATE_UPLOADS_ONLY/);assert.throws(()=>validatePrivatePublication({...base,privacyStatus:"unlisted"}),/PRIVATE_UPLOADS_ONLY/)});
test("enforces Made for Kids channel classification",()=>{assert.throws(()=>validatePrivatePublication({...base,channel:"kids",madeForKids:false}),/MADE_FOR_KIDS_CHANNEL_MISMATCH/);assert.equal(validatePrivatePublication({...base,channel:"kids",madeForKids:true}).madeForKids,true)});
test("rejects malformed YouTube IDs and missing job identity",()=>{assert.throws(()=>validatePrivatePublication({...base,videoId:"bad"}),/INVALID_YOUTUBE_VIDEO_ID/);assert.throws(()=>validatePrivatePublication({...base,jobId:"bad"}),/INVALID_JOB_ID/)});
