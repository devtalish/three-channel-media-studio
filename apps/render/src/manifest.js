import path from "node:path";
export const PALETTES=Object.freeze({
  islamic:["#101b2d","#173b42","#34445c","#6b5438"],
  kids:["#233c72","#8c4771","#28776f","#8b623b"],
  discovery:["#17253b","#334e68","#4d3f69","#70523c"]
});
export function validateManifest(input,{workspace=process.cwd()}={}) {
  if(!input||typeof input!=="object"||Array.isArray(input)) throw new TypeError("INVALID_RENDER_MANIFEST");
  if(!["islamic","kids","discovery"].includes(input.channel)) throw new TypeError("INVALID_CHANNEL");
  const title=String(input.title||"").trim();
  if(!title||title.length>100) throw new TypeError("INVALID_TITLE");
  if(!Array.isArray(input.scenes)||input.scenes.length<1||input.scenes.length>40) throw new TypeError("INVALID_SCENES");
  let total=0;
  const scenes=input.scenes.map((scene,index)=>{
    if(!scene||typeof scene!=="object") throw new TypeError("INVALID_SCENE_"+index);
    const heading=String(scene.heading||"").trim(),caption=String(scene.caption||"").trim();
    const duration=Number(scene.duration);
    if(!heading||heading.length>100||caption.length>240) throw new TypeError("INVALID_SCENE_TEXT_"+index);
    if(!Number.isFinite(duration)||duration<2||duration>30) throw new TypeError("INVALID_SCENE_DURATION_"+index);
    total+=duration;
    const palette=PALETTES[input.channel],background=scene.background||palette[index%palette.length];
    if(!palette.includes(background)) throw new TypeError("INVALID_SCENE_PALETTE_"+index);
    return Object.freeze({heading,caption,duration,background});
  });
  if(total>600) throw new TypeError("RENDER_DURATION_LIMIT");
  let voiceover=null;
  if(input.voiceoverPath!==undefined&&input.voiceoverPath!==null){
    const resolved=path.resolve(workspace,String(input.voiceoverPath));
    const root=path.resolve(workspace)+path.sep;
    if(!resolved.startsWith(root)) throw new TypeError("VOICEOVER_PATH_OUTSIDE_WORKSPACE");
    voiceover=resolved;
  }
  return Object.freeze({channel:input.channel,title,scenes:Object.freeze(scenes),duration:total,voiceoverPath:voiceover});
}
export function safeFileStem(value) {
  return String(value||"video").normalize("NFKD").replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,64)||"video";
}
