import {open,stat} from "node:fs/promises";
import {beginResumableUpload} from "../../api/src/youtube.js";

/** Upload a local runner file directly to YouTube in bounded resumable chunks. */
export async function uploadVideoResumable({accessToken,filePath,metadata,contentType="video/mp4",chunkSize=8*1024*1024,fetchImpl=fetch}) {
  if(!Number.isSafeInteger(chunkSize)||chunkSize<256*1024||chunkSize%(256*1024)!==0)throw new TypeError("INVALID_UPLOAD_CHUNK_SIZE");
  const info=await stat(filePath);
  if(!info.isFile()||!Number.isSafeInteger(info.size)||info.size<1||info.size>1500*1024*1024)throw new TypeError("INVALID_VIDEO_FILE");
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
