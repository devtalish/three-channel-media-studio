const TOKEN_ENDPOINT="https://oauth2.googleapis.com/token";
const YOUTUBE_CHANNELS="https://www.googleapis.com/youtube/v3/channels?part=id,snippet&mine=true";
const ALLOWED_SCOPES=new Set(["https://www.googleapis.com/auth/youtube.upload","https://www.googleapis.com/auth/youtube.readonly","https://www.googleapis.com/auth/yt-analytics.readonly"]);
function b64(bytes){let binary="";for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary)}
function unb64(value){const binary=atob(value);return Uint8Array.from(binary,c=>c.charCodeAt(0))}
async function deriveKey(material){if(typeof material!=="string"||material.length<32)throw new Error("OAUTH_ENCRYPTION_KEY_TOO_SHORT");const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(material));return crypto.subtle.importKey("raw",digest,{name:"AES-GCM"},false,["encrypt","decrypt"])}
export function createAuthorizationUrl({clientId,redirectUri,state,scopes=["https://www.googleapis.com/auth/youtube.upload"]}){
  if(!clientId||!state||state.length<32)throw new TypeError("INVALID_OAUTH_CONFIGURATION");
  const redirect=new URL(redirectUri);if(redirect.protocol!=="https:")throw new TypeError("OAUTH_REDIRECT_MUST_USE_HTTPS");
  if(!Array.isArray(scopes)||!scopes.length||scopes.some(s=>!ALLOWED_SCOPES.has(s)))throw new TypeError("UNAPPROVED_OAUTH_SCOPE");
  const url=new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search=new URLSearchParams({client_id:clientId,redirect_uri:redirect.toString(),response_type:"code",scope:scopes.join(" "),access_type:"offline",prompt:"consent",include_granted_scopes:"true",state}).toString();
  return url.toString();
}
export async function exchangeAuthorizationCode({code,clientId,clientSecret,redirectUri,fetchImpl=fetch}){
  if(!code||!clientId||!clientSecret||!redirectUri)throw new Error("OAUTH_CONFIGURATION_INCOMPLETE");
  const response=await fetchImpl(TOKEN_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({code,client_id:clientId,client_secret:clientSecret,redirect_uri:redirectUri,grant_type:"authorization_code"})});
  if(!response.ok)throw new Error("GOOGLE_OAUTH_EXCHANGE_FAILED");
  const token=await response.json();
  if(typeof token.access_token!=="string"||!Number.isFinite(token.expires_in))throw new Error("GOOGLE_OAUTH_TOKEN_INVALID");
  return token;
}
export async function refreshAccessToken({refreshToken,clientId,clientSecret,fetchImpl=fetch}){
  if(!refreshToken||!clientId||!clientSecret)throw new Error("OAUTH_CONFIGURATION_INCOMPLETE");
  const response=await fetchImpl(TOKEN_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({refresh_token:refreshToken,client_id:clientId,client_secret:clientSecret,grant_type:"refresh_token"})});
  if(!response.ok)throw new Error("GOOGLE_OAUTH_REFRESH_FAILED");
  const token=await response.json();if(typeof token.access_token!=="string"||!Number.isFinite(token.expires_in))throw new Error("GOOGLE_OAUTH_TOKEN_INVALID");return token;
}
export async function fetchAuthorizedYouTubeChannel(accessToken,fetchImpl=fetch){
  const response=await fetchImpl(YOUTUBE_CHANNELS,{headers:{Authorization:"Bearer "+accessToken}});
  if(!response.ok)throw new Error("YOUTUBE_CHANNEL_LOOKUP_FAILED");
  const data=await response.json(),channel=data.items?.[0];
  if(!channel?.id||!channel?.snippet?.title)throw new Error("YOUTUBE_CHANNEL_NOT_FOUND");
  return {channelId:channel.id,title:channel.snippet.title};
}
export async function encryptSecret(value,keyMaterial){
  const key=await deriveKey(keyMaterial),iv=crypto.getRandomValues(new Uint8Array(12));
  const encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(String(value)));
  return "v1."+b64(iv)+"."+b64(new Uint8Array(encrypted));
}
export async function decryptSecret(value,keyMaterial){
  const parts=String(value).split(".");if(parts.length!==3||parts[0]!=="v1")throw new Error("INVALID_ENCRYPTED_SECRET");
  const key=await deriveKey(keyMaterial),plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(parts[1])},key,unb64(parts[2]));
  return new TextDecoder().decode(plain);
}

export async function revokeGoogleToken(token,fetchImpl=fetch){
  if(typeof token!=="string"||!token)return false;
  const response=await fetchImpl("https://oauth2.googleapis.com/revoke",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({token})});
  return response.ok;
}
