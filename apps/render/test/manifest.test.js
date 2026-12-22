import test from "node:test";
import assert from "node:assert/strict";
import {validateManifest,safeFileStem} from "../src/manifest.js";
const base={channel:"discovery",title:"A New Beginning",scenes:[{heading:"The first step",caption:"Small actions create momentum.",duration:5,background:"#17253b"}]};
test("validates a channel render manifest and sums scene durations",()=>{const m=validateManifest(base);assert.equal(m.duration,5);assert.equal(m.scenes.length,1)});
test("rejects unknown channels, excessive duration and unapproved palette values",()=>{assert.throws(()=>validateManifest({...base,channel:"other"}),/INVALID_CHANNEL/);assert.throws(()=>validateManifest({...base,scenes:[{...base.scenes[0],duration:31}]}),/INVALID_SCENE_DURATION/);assert.throws(()=>validateManifest({...base,scenes:[{...base.scenes[0],background:"#ffffff"}]}),/INVALID_SCENE_PALETTE/)});
test("rejects invalid text, scene count and traversal voiceover paths",()=>{assert.throws(()=>validateManifest({...base,title:""}),/INVALID_TITLE/);assert.throws(()=>validateManifest({...base,scenes:[]}),/INVALID_SCENES/);assert.throws(()=>validateManifest({...base,voiceoverPath:"../secret.wav"},{workspace:"/tmp/work"}),/VOICEOVER_PATH_OUTSIDE_WORKSPACE/)});
test("normalizes output names without path characters",()=>{assert.equal(safeFileStem("../My video!"),"My-video")});
