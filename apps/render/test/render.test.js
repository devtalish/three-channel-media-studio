import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import fs from "node:fs/promises";
import path from "node:path";
import {renderVideo} from "../src/render.js";

test("renders a real H.264/AAC MP4 and cleans temporary scene files",async()=>{
  const workspace=await fs.mkdtemp(path.join(os.tmpdir(),"media-studio-test-"));
  try{
    const result=await renderVideo({channel:"discovery",title:"Render Integration Test",scenes:[
      {heading:"Scene one",caption:"First scene of the test.",duration:2,background:"#17253b"},
      {heading:"Scene two",caption:"Second scene of the test.",duration:2,background:"#334e68"}
    ]},{workspace,outputDir:path.join(workspace,"output")});
    assert.equal(result.channel,"discovery");
    assert.ok(result.bytes>10000);
    assert.match(result.sha256,/^[a-f0-9]{64}$/);
    assert.ok(Math.abs(result.duration-4)<0.35);
    assert.equal(result.qc.video.codec_name,"h264");
    assert.equal(result.qc.audio.codec_name,"aac");
    assert.equal((await fs.readdir(workspace)).filter(x=>x.startsWith(".render-job-")).length,0);
  }finally{await fs.rm(workspace,{recursive:true,force:true})}
});

import {uploadVideoResumable} from "../src/youtube-upload.js";

test("uploads a local video directly to YouTube in bounded resumable chunks",async()=>{
  const workspace=await fs.mkdtemp(path.join(os.tmpdir(),"media-studio-upload-")),file=path.join(workspace,"sample.mp4"),calls=[];
  try{
    await fs.writeFile(file,Buffer.alloc(300000,7));
    const fetchImpl=async(url,options={})=>{
      calls.push({method:options.method,range:options.headers?.["Content-Range"]||null});
      if(options.method==="POST")return {ok:true,headers:new Headers({Location:"https://www.googleapis.com/upload/youtube/v3/videos?upload_id=mock"})};
      if(options.headers["Content-Range"].startsWith("bytes 0-"))return {status:308,ok:false};
      return {status:201,ok:true,json:async()=>({id:"abcdefghijk"})};
    };
    const result=await uploadVideoResumable({accessToken:"test-token",filePath:file,metadata:{title:"Test upload",madeForKids:false},chunkSize:256*1024,fetchImpl});
    assert.equal(result.videoId,"abcdefghijk");assert.equal(result.bytesUploaded,300000);assert.equal(result.privacyStatus,"private");
    assert.equal(calls.length,3);assert.equal(calls[1].range,"bytes 0-262143/300000");assert.equal(calls[2].range,"bytes 262144-299999/300000");
  }finally{await fs.rm(workspace,{recursive:true,force:true})}
});
