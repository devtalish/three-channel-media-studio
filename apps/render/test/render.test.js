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
