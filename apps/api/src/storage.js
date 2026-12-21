const SAFE_SEGMENT=/^[a-z0-9][a-z0-9._-]{0,180}$/i;
export function validateObjectKey(key,jobId) {
  if (typeof key!=="string") throw new TypeError("INVALID_OBJECT_KEY");
  const parts=key.split("/");
  if (parts.length<3 || parts[0]!=="jobs" || parts[1]!==jobId || parts.slice(2).some(p=>!SAFE_SEGMENT.test(p)||p==="."||p==="..")) throw new TypeError("INVALID_OBJECT_KEY");
  return key;
}
export async function putPrivateObject(bucket,{key,jobId,body,contentType,maxBytes=100_000_000,customMetadata={}}) {
  validateObjectKey(key,jobId);
  if (!bucket || typeof bucket.put!=="function") throw new Error("MEDIA_STORAGE_NOT_CONFIGURED");
  if (!(body instanceof ArrayBuffer) && !ArrayBuffer.isView(body) && !(body instanceof ReadableStream)) throw new TypeError("INVALID_UPLOAD_BODY");
  if (body instanceof ArrayBuffer && body.byteLength>maxBytes) throw new RangeError("UPLOAD_TOO_LARGE");
  if (ArrayBuffer.isView(body) && body.byteLength>maxBytes) throw new RangeError("UPLOAD_TOO_LARGE");
  if (typeof contentType!=="string" || !["video/mp4","video/webm","audio/mpeg","audio/wav","image/png","image/jpeg","image/webp","text/plain","text/vtt"].includes(contentType)) throw new TypeError("INVALID_CONTENT_TYPE");
  return bucket.put(key,body,{httpMetadata:{contentType},customMetadata:{jobId,...customMetadata}});
}
export async function getPrivateObject(bucket,key,jobId) {
  validateObjectKey(key,jobId);
  if (!bucket || typeof bucket.get!=="function") throw new Error("MEDIA_STORAGE_NOT_CONFIGURED");
  return bucket.get(key);
}
