import path from "node:path";
import fs from "node:fs/promises";
import {uploadVideoResumable} from "./youtube-upload.js";
const base=(process.env.STUDIO_API_URL||"").replace(/\/$/,""),ownerToken=process.env.STUDIO_OWNER_API_TOKEN,channel=process.env.CHANNEL_SLUG,filePath=process.env.VIDEO_FILE,manifestPath=process.env.MANIFEST_PATH;
if(!base.startsWith("https://")||!ownerToken||!["islamic","kids","discovery"].includes(channel)||!filePath||!manifestPath){console.error("Missing or invalid upload environment. Require HTTPS API URL, owner token, channel, video file and manifest.");process.exit(2)}
const manifest=JSON.parse(await fs.readFile(path.resolve(manifestPath),"utf8"));
const response=await fetch(base+"/api/youtube/access-token",{method:"POST",headers:{Authorization:"Bearer "+ownerToken,"Content-Type":"application/json"},body:JSON.stringify({channel})});
const credentials=await response.json().catch(()=>({}));
if(!response.ok||!credentials.accessToken){console.error("YouTube credentials unavailable: "+(credentials.error||response.status));process.exit(1)}
const result=await uploadVideoResumable({accessToken:credentials.accessToken,filePath:path.resolve(filePath),metadata:{title:manifest.title,description:manifest.description||"",privacyStatus:"private",madeForKids:channel==="kids"}});
console.log(JSON.stringify({channel,videoId:result.videoId,privacyStatus:result.privacyStatus,bytesUploaded:result.bytesUploaded,youtubeChannelId:credentials.youtubeChannelId,youtubeChannelTitle:credentials.youtubeChannelTitle}));
