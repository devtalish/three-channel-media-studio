const YOUTUBE_VIDEO_ID=/^[A-Za-z0-9_-]{11}$/;
export const STORAGE_MODES=Object.freeze(["ephemeral","youtube_private"]);
/**
 * Describes where an artifact lives without requiring a persistent object store.
 * Intermediate assets live only for the lifetime of a render job. Final video
 * files are sent directly to YouTube with private visibility.
 */
export function validateStorageMetadata({mode="ephemeral",ref=null}={}) {
  if(!STORAGE_MODES.includes(mode)) throw new TypeError("UNSUPPORTED_STORAGE_MODE");
  if(mode==="ephemeral" && ref!==null) throw new TypeError("EPHEMERAL_STORAGE_CANNOT_HAVE_REFERENCE");
  if(mode==="youtube_private" && (typeof ref!=="string" || !YOUTUBE_VIDEO_ID.test(ref))) throw new TypeError("INVALID_YOUTUBE_VIDEO_REFERENCE");
  return Object.freeze({storageMode:mode,storageRef:ref,durable:mode==="youtube_private"});
}
export function storagePolicy() {
  return Object.freeze({
    mode:"ephemeral_runner_to_youtube_private",
    persistentMediaBucket:false,
    intermediateRetention:"runner_job_lifetime",
    finalVideoRetention:"youtube_account",
    optionalArchive:"not_configured"
  });
}
