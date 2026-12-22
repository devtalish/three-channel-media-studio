export function validatePrivatePublication(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("INVALID_PUBLICATION");
  if (typeof input.jobId !== "string" || !/^[a-f0-9-]{36}$/i.test(input.jobId)) throw new Error("INVALID_JOB_ID");
  if (!["islamic","kids","discovery"].includes(input.channel)) throw new Error("INVALID_CHANNEL");
  if (typeof input.videoId !== "string" || !/^[A-Za-z0-9_-]{11}$/.test(input.videoId)) throw new Error("INVALID_YOUTUBE_VIDEO_ID");
  if (input.privacyStatus !== "private") throw new Error("PRIVATE_UPLOADS_ONLY");
  if (input.madeForKids !== (input.channel === "kids")) throw new Error("MADE_FOR_KIDS_CHANNEL_MISMATCH");
  if (typeof input.title !== "string" || !input.title.trim() || input.title.length > 100) throw new Error("INVALID_PUBLICATION_TITLE");
  if (typeof (input.description || "") !== "string" || (input.description || "").length > 5000) throw new Error("INVALID_PUBLICATION_DESCRIPTION");
  return Object.freeze({jobId:input.jobId,channel:input.channel,videoId:input.videoId,privacyStatus:"private",madeForKids:input.madeForKids,title:input.title.trim(),description:input.description || ""});
}
