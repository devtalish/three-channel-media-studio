import fs from "node:fs/promises";
import path from "node:path";
import {renderVideo} from "./render.js";

const [manifestArg,outputDirArg]=process.argv.slice(2);
if(!manifestArg){console.error("Usage: node src/cli.js <manifest.json> [output-directory]");process.exit(2)}
const manifestPath=path.resolve(manifestArg),workspace=path.dirname(manifestPath);
try{
  const manifest=JSON.parse(await fs.readFile(manifestPath,"utf8"));
  const result=await renderVideo(manifest,{workspace,outputDir:outputDirArg?path.resolve(outputDirArg):path.join(workspace,"output")});
  console.log(JSON.stringify({...result,output:path.relative(workspace,result.output)},null,2));
}catch(error){console.error(JSON.stringify({error:error.message}));process.exit(1)}
