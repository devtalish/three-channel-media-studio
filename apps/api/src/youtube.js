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
  if (typeof contentType!=="string" || !/^(video\\/mp4|video\\/webm)$/.test(contentType)) throw new TypeError("UNSUPPORTED_VIDEO_TYPE");
  const resource=validateVideoMetadata(metadata);
  const response=await fetchImpl(API+"/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",{method:"POST",headers:{Authorization:"Bearer "+accessToken,"Content-Type":"application/json; charset=UTF-8","X-Upload-Content-Type":contentType,"X-Upload-Content-Length":String(contentLength)},body:JSON.stringify(resource)});
  if (!response.ok) throw new Error("YOUTUBE_UPLOAD_SESSION_FAILED_"+response.status);
  const location=response.headers.get("Location");
  if (!location || !location.startsWith("https://www.googleapis.com/upload/youtube/")) throw new Error("INVALID_YOUTUBE_UPLOAD_URL");
  return {uploadUrl:location};
}
