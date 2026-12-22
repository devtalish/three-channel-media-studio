import {validateEditorialPackage} from "../../api/src/editorial.js";
import {validateManifest} from "./manifest.js";
export function editorialToRenderManifest(input,{workspace=process.cwd(),voiceoverPath}={}) {
  const editorial=validateEditorialPackage(input);
  const scenes=editorial.scenes.map((scene,index)=>({
    heading:String(scene.heading||scene.visual).trim().slice(0,100),
    caption:String(scene.caption||scene.lyricLine||scene.visual).trim().slice(0,240),
    duration:scene.duration,
    ...(scene.background?{background:scene.background}:{})
  }));
  return validateManifest({channel:editorial.channel,title:editorial.title,scenes,voiceoverPath:voiceoverPath??null},{workspace});
}
