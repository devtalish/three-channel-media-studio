import fs from "node:fs/promises";
import path from "node:path";
import {spawn} from "node:child_process";
import {createReadStream} from "node:fs";
import {createHash} from "node:crypto";
import {validateManifest,safeFileStem} from "./manifest.js";

function run(command,args) {
  return new Promise((resolve,reject)=>{
    const child=spawn(command,args,{stdio:["ignore","ignore","pipe"]});
    let stderr="";
    child.stderr.on("data",chunk=>{stderr+=chunk.toString();if(stderr.length>12000)stderr=stderr.slice(-12000)});
    child.on("error",reject);
    child.on("close",code=>code===0?resolve():reject(new Error(command+" failed ("+code+"): "+stderr.slice(-4000))));
  });
}
function filterPath(value){return value.replace(/\\/g,"\\\\").replace(/:/g,"\\:").replace(/'/g,"\\'").replace(/,/g,"\\,").replace(/\[/g,"\\[").replace(/\]/g,"\\]")}
function drawText(file,y,size,color){return "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:textfile="+filterPath(file)+":fontcolor="+color+":fontsize="+size+":x=(w-text_w)/2:y="+y+":line_spacing=12:shadowcolor=black@0.5:shadowx=2:shadowy=2"}
export function wrapText(value,max){const words=String(value).trim().split(/\s+/),lines=[];let line="";for(const word of words){const next=line?line+" "+word:word;if(next.length>max&&line){lines.push(line);line=word}else line=next}if(line)lines.push(line);return lines.join("\n")}
async function probe(file,ffprobe="ffprobe"){
  const out=await new Promise((resolve,reject)=>{const child=spawn(ffprobe,["-v","error","-show_entries","format=duration,size","-show_entries","stream=codec_type,codec_name,width,height","-of","json",file],{stdio:["ignore","pipe","pipe"]});let data="",err="";child.stdout.on("data",x=>data+=x);child.stderr.on("data",x=>err+=x);child.on("error",reject);child.on("close",c=>c===0?resolve(data):reject(new Error(err)))});
  const report=JSON.parse(out),video=report.streams?.find(x=>x.codec_type==="video"),audio=report.streams?.find(x=>x.codec_type==="audio"),duration=Number(report.format?.duration),bytes=Number(report.format?.size);
  if(!video||video.codec_name!=="h264"||video.width!==1280||video.height!==720)throw new Error("QC_VIDEO_STREAM_FAILED");
  if(!audio||audio.codec_name!=="aac")throw new Error("QC_AUDIO_STREAM_FAILED");
  if(!Number.isFinite(duration)||Math.abs(duration-Number(report.format.duration))>0.1||bytes<10000)throw new Error("QC_CONTAINER_FAILED");
  return {duration,bytes,video,audio};
}
export async function renderVideo(input,{workspace=process.cwd(),outputDir=path.join(workspace,"output"),ffmpeg="ffmpeg",ffprobe="ffprobe"}={}) {
  const manifest=validateManifest(input,{workspace});
  await fs.mkdir(outputDir,{recursive:true});
  const work=await fs.mkdtemp(path.join(workspace,".render-job-"));
  const stem=safeFileStem(manifest.title),output=path.resolve(outputDir,stem+".mp4");
  try{
    const clips=[];
    for(let i=0;i<manifest.scenes.length;i++){
      const scene=manifest.scenes[i],heading=path.join(work,"heading-"+i+".txt"),caption=path.join(work,"caption-"+i+".txt"),clip=path.join(work,"scene-"+i+".mp4");
      await fs.writeFile(heading,wrapText(scene.heading,28),{mode:0o600});await fs.writeFile(caption,wrapText(scene.caption,58),{mode:0o600});
      const vf=["zoompan=z='min(zoom+0.00025,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1280x720:fps=30","drawbox=x=0:y=0:w=iw:h=18:color=0xD5AD68@0.95:t=fill",drawText(heading,245,54,"white"),drawText(caption,350,30,"0xF2F5F8")].join(",");
      await run(ffmpeg,["-hide_banner","-loglevel","error","-y","-f","lavfi","-i","color=c="+scene.background.replace("#","0x")+":s=1280x720:r=30","-vf",vf,"-t",String(scene.duration),"-an","-c:v","libx264","-preset","veryfast","-crf","22","-pix_fmt","yuv420p","-r","30",clip]);
      clips.push(clip);
    }
    const list=path.join(work,"concat.txt");
    await fs.writeFile(list,clips.map(file=>"file '"+file.replace(/'/g,"'\\''")+"'").join("\n")+"\n",{mode:0o600});
    const joined=path.join(work,"joined.mp4");
    await run(ffmpeg,["-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",list,"-c","copy",joined]);
    if(manifest.voiceoverPath) await fs.access(manifest.voiceoverPath);
    const args=["-hide_banner","-loglevel","error","-y","-i",joined];
    if(manifest.voiceoverPath) args.push("-stream_loop","-1","-i",manifest.voiceoverPath);
    else args.push("-f","lavfi","-i","anullsrc=channel_layout=stereo:sample_rate=48000");
    args.push("-map","0:v:0","-map","1:a:0","-t",String(manifest.duration),"-c:v","copy","-c:a","aac","-b:a","192k","-af","apad","-movflags","+faststart",output);
    await run(ffmpeg,args);
    const qc=await probe(output,ffprobe);
    if(Math.abs(qc.duration-manifest.duration)>0.35)throw new Error("QC_DURATION_MISMATCH");
    if(qc.bytes>1500*1024*1024)throw new Error("QC_OUTPUT_SIZE_LIMIT");
    return {output,channel:manifest.channel,duration:qc.duration,bytes:qc.bytes,sha256:await hashFile(output),qc};
  }finally{await fs.rm(work,{recursive:true,force:true})}
}
async function hashFile(file){const hash=createHash("sha256");for await(const chunk of createReadStream(file))hash.update(chunk);return hash.digest("hex")}
