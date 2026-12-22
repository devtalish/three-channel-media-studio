function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
}
export function validateAnalyticsRange(startDate,endDate) {
  if (!validDate(startDate) || !validDate(endDate) || startDate > endDate) throw new Error("INVALID_ANALYTICS_DATE_RANGE");
  const days = (Date.parse(endDate+"T00:00:00Z")-Date.parse(startDate+"T00:00:00Z"))/86400000;
  if (days > 365) throw new Error("ANALYTICS_RANGE_LIMIT_EXCEEDED");
  return {startDate,endDate};
}
export async function fetchChannelAnalytics({accessToken,startDate,endDate,fetchImpl=fetch}) {
  validateAnalyticsRange(startDate,endDate);
  if (typeof accessToken !== "string" || !accessToken) throw new Error("YOUTUBE_ACCESS_TOKEN_REQUIRED");
  const url = new URL("https://youtubeanalytics.googleapis.com/v2/reports");
  url.search = new URLSearchParams({ids:"channel==MINE",startDate,endDate,metrics:"views,estimatedMinutesWatched,averageViewDuration,subscribersGained,subscribersLost",dimensions:"video",sort:"-views"}).toString();
  const response = await fetchImpl(url.toString(),{headers:{Authorization:"Bearer "+accessToken,Accept:"application/json"}});
  if (!response.ok) throw new Error("YOUTUBE_ANALYTICS_HTTP_"+response.status);
  const report = await response.json();
  const headers = (report.columnHeaders||[]).map(x=>x.name);
  const rows = Array.isArray(report.rows)?report.rows:[];
  return rows.map(row=>{
    const value=Object.fromEntries(headers.map((name,index)=>[name,row[index]]));
    if(typeof value.video!=="string"||!value.video) return null;
    return Object.freeze({videoId:value.video,views:Number(value.views||0),estimatedMinutesWatched:Number(value.estimatedMinutesWatched||0),averageViewDuration:Number(value.averageViewDuration||0),subscribersGained:Number(value.subscribersGained||0),subscribersLost:Number(value.subscribersLost||0)});
  }).filter(Boolean);
}
