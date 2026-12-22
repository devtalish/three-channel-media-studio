import {open,stat} from "node:fs/promises";
const API="https://www.googleapis.com";
export function validateVideoMetadata(meta) {
  if (!meta || typeof meta!=="object") throw new TypeError("INVALID_VIDEO_METADATA");
  const title=String(meta.title||"").trim(),description=String(meta.description||"");
  if (!title || title.length>100 || description.length>5000) throw new TypeError("INVALID_VIDEO_METADATA");
  if (!["private","unlisted","public"].includes(meta.privacyStatus||"private")) throw new TypeError("INVALID_PRIVACY_STATUS");
  if (typeof meta.madeForKids!=="boolean") throw new TypeError("MADE_FOR_KIDS_FLAG_REQUIRED");
  if (meta.privacyStatus==="public" && meta.publicationApproved!==true) throw new Error("PUBLICATION_APPROVAL_REQUIRED");
  return {snippet:{title,description,categoryId:String(meta.categoryId||"22"),tags:Array.isArray(meta.tags)?meta.tags.slice(0,30).map(String):[]},status:{privacyStatus:meta.privacyStatus||"private",selfDeclaredMadeForKids:meta.madeForKids}};
}
export async function beginResumableUpload({accessToken,metadata,contentType,contentLength,fetchImpl=fetch}) {
  if (typeof accessToken!=="string" || !accessToken) throw new Error("YOUTUBE_AUTH_REQUIRED");
  if (!Number.isSafeInteger(contentLength) || contentLength<1) throw new TypeError("INVALID_CONTENT_LENGTH");
  if (!["video/mp4","video/webm"].includes(contentType)) throw new TypeError("UNSUPPORTED_VIDEO_TYPE");
  const resource=validateVideoMetadata(metadata);
  const response=await fetchImpl(API+"/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",{method:"POST",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json; charset=UTF-8","X-Upload-Content-Type":contentType,"X-Upload-Content-Length":String(contentLength)},body:JSON.stringify(resource)});
  if (!response.ok) throw new Error("YOUTUBE_UPLOAD_SESSION_FAILED_"+response.status);
  const location=response.headers.get("Location");
  if (!location || !location.startsWith("https://www.googleapis.com/upload/youtube/")) throw new Error("INVALID_YOUTUBE_UPLOAD_URL");
  return {uploadUrl:location};
}

/**
 * Uploads a local MP4 in bounded resumable chunks. Intended for a trusted
 * Node.js GitHub Actions runner, never a browser or Cloudflare Worker.
 * The session URL is kept in memory and is never logged or persisted.
 */
export async function uploadVideoResumable({accessToken,filePath,metadata,contentType="video/mp4",chunkSize=8*1024*1024,fetchImpl=fetch}) {
  if(!Number.isSafeInteger(chunkSize)||chunkSize<256*1024||chunkSize%(256*1024)!==0)throw new TypeError("INVALID_UPLOAD_CHUNK_SIZE");
  const info=await stat(filePath);
  if(!info.isFile()||!Number.isSafeInteger(info.size)||info.size<1)throw new TypeError("INVALID_VIDEO_FILE");
  const {uploadUrl}=await beginResumableUpload({accessToken,metadata,contentType,contentLength:info.size,fetchImpl});
  const file=await open(filePath,"r");
  try{
    let offset=0,last=null;
    while(offset<info.size){
      const length=Math.min(chunkSize,info.size-offset),buffer=Buffer.allocUnsafe(length);
      const {bytesRead}=await file.read(buffer,0,length,offset);
      if(bytesRead!==length)throw new Error("VIDEO_FILE_READ_INCOMPLETE");
      const end=offset+length-1,isFinal=end===info.size-1;
      const response=await fetchImpl(uploadUrl,{method:"PUT",headers:{"Content-Type":contentType,"Content-Length":String(length),"Content-Range":`bytes ${offset}-${end}/${info.size}`},body:buffer});
      if(!isFinal){
        if(response.status!==308)throw new Error("YOUTUBE_UPLOAD_CHUNK_FAILED_"+response.status);
        offset=end+1;continue;
      }
      if(!response.ok)throw new Error("YOUTUBE_UPLOAD_FINAL_CHUNK_FAILED_"+response.status);
      last=await response.json();
      if(typeof last.id!=="string"||!last.id)throw new Error("YOUTUBE_UPLOAD_VIDEO_ID_MISSING");
      offset=end+1;
    }
    return {videoId:last.id,bytesUploaded:info.size,privacyStatus:metadata.privacyStatus||"private"};
  }finally{await file.close()}
}
