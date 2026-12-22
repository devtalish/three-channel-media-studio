import fs from "node:fs/promises";
import path from "node:path";
import {renderVideo} from "./render.js";
import {editorialToRenderManifest} from "./editorial-manifest.js";
const input=process.argv[2],outputDir=process.argv[3]||"output";
if(!input){console.error("Usage: node src/render-package-cli.js <editorial-package.json> [output-dir]");process.exit(2)}
try{
  const workspace=process.cwd(),pkg=JSON.parse(await fs.readFile(path.resolve(input),"utf8"));
  const manifest=editorialToRenderManifest(pkg,{workspace});
  const result=await renderVideo(manifest,{workspace,outputDir:path.resolve(outputDir)});
  console.log(JSON.stringify({channel:result.channel,output:path.relative(workspace,result.output),duration:result.duration,bytes:result.bytes,sha256:result.sha256,qc:result.qc}));
}catch(error){console.error("RENDER_PACKAGE_FAILED: "+String(error.message||error));process.exit(1)}
