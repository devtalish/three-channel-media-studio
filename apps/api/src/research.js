const CHANNELS = new Set(["islamic","kids","discovery"]);
const ISLAMIC_TYPES = new Set(["quran","hadith","historical_report","scholarly_interpretation","narrator_explanation"]);
const BLOCKED_HOSTS = new Set(["localhost","127.0.0.1","::1","0.0.0.0"]);
function normalizedHost(raw) {
  let url;
  try { url = new URL(raw); } catch { throw new Error("INVALID_EVIDENCE_URL"); }
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("EVIDENCE_URL_MUST_BE_PUBLIC_HTTPS");
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (BLOCKED_HOSTS.has(host) || host.endsWith(".localhost") || host.endsWith(".local") || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host)) throw new Error("EVIDENCE_URL_MUST_BE_PUBLIC_HTTPS");
  return { url, host };
}
function cleanText(value, max, code) {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error(code);
  return value.trim();
}
export function validateResearchDossier(input) {
  if (!input || typeof input !== "object" || Array.isArray(input) || !CHANNELS.has(input.channel)) throw new Error("INVALID_RESEARCH_DOSSIER");
  const title = cleanText(input.title, 200, "INVALID_RESEARCH_TITLE");
  const thesis = cleanText(input.thesis, 3000, "INVALID_RESEARCH_THESIS");
  if (!Array.isArray(input.claims) || input.claims.length < 1 || input.claims.length > 80) throw new Error("RESEARCH_CLAIMS_REQUIRED");
  const claims = input.claims.map((claim, index) => {
    if (!claim || typeof claim !== "object") throw new Error("INVALID_RESEARCH_CLAIM_" + index);
    const text = cleanText(claim.text, 4000, "INVALID_RESEARCH_CLAIM_" + index);
    const type = claim.type || "fact";
    if (!["fact", "opinion", "interpretation"].includes(type)) throw new Error("INVALID_RESEARCH_CLAIM_TYPE");
    const evidence = Array.isArray(claim.evidence) ? claim.evidence : [];
    if (evidence.length > 12) throw new Error("TOO_MANY_EVIDENCE_ITEMS");
    const seen = new Set();
    const checked = evidence.map((item) => {
      if (!item || typeof item !== "object") throw new Error("INVALID_EVIDENCE_ITEM");
      const {url, host} = normalizedHost(item.url);
      if (seen.has(host)) throw new Error("EVIDENCE_SOURCES_MUST_BE_INDEPENDENT");
      seen.add(host);
      return Object.freeze({
        url: url.toString(),
        host,
        title: cleanText(item.title, 300, "EVIDENCE_TITLE_REQUIRED"),
        publisher: cleanText(item.publisher, 160, "EVIDENCE_PUBLISHER_REQUIRED"),
        excerpt: cleanText(item.excerpt, 1200, "EVIDENCE_EXCERPT_REQUIRED"),
        publishedAt: item.publishedAt == null ? null : cleanText(item.publishedAt, 40, "INVALID_EVIDENCE_DATE"),
        sourceType: item.sourceType == null ? null : cleanText(item.sourceType, 40, "INVALID_EVIDENCE_TYPE"),
        reference: item.reference == null ? null : cleanText(item.reference, 500, "INVALID_EVIDENCE_REFERENCE"),
        hadithGrade: item.hadithGrade == null ? null : cleanText(item.hadithGrade, 80, "INVALID_HADITH_GRADE")
      });
    });
    if (input.channel === "discovery" && type === "fact" && new Set(checked.map(x=>x.host)).size < 2) throw new Error("DISCOVERY_FACT_REQUIRES_TWO_INDEPENDENT_SOURCES");
    if (input.channel === "islamic") {
      if (!ISLAMIC_TYPES.has(claim.sourceType)) throw new Error("ISLAMIC_SOURCE_TYPE_REQUIRED");
      if (!claim.reference || typeof claim.reference !== "string" || !claim.reference.trim()) throw new Error("ISLAMIC_REFERENCE_REQUIRED");
      if (claim.sourceType === "hadith" && (!claim.hadithGrade || typeof claim.hadithGrade !== "string")) throw new Error("HADITH_GRADE_REQUIRED");
      if (checked.length < 1) throw new Error("ISLAMIC_CLAIM_EVIDENCE_REQUIRED");
    }
    if (input.channel === "kids" && (type === "fact" && checked.length < 1)) throw new Error("KIDS_EDUCATIONAL_FACT_REQUIRES_EVIDENCE");
    return Object.freeze({text, type, sourceType: claim.sourceType || null, reference: claim.reference || null, hadithGrade: claim.hadithGrade || null, evidence: Object.freeze(checked)});
  });
  let originality = null;
  if (input.channel === "kids") {
    const o = input.originality;
    if (!o || o.lyrics !== true || o.melody !== true || o.music !== true || o.characters !== true || o.visuals !== true) throw new Error("KIDS_ORIGINALITY_PLAN_REQUIRED");
    originality = Object.freeze({lyrics:true, melody:true, music:true, characters:true, visuals:true, notes:cleanText(o.notes,1000,"KIDS_ORIGINALITY_NOTES_REQUIRED")});
  }
  const domains = new Set(claims.flatMap(c=>c.evidence.map(e=>e.host)));
  return Object.freeze({channel:input.channel,title,thesis,claims:Object.freeze(claims),originality,sourceDomains:Object.freeze([...domains]),claimCount:claims.length,evidenceCount:claims.reduce((n,c)=>n+c.evidence.length,0),requiresHumanReview:true,readyForPublication:false});
}
export function scoreResearchDossier(dossier) {
  const checked = validateResearchDossier(dossier);
  const sourceDiversity = Math.min(checked.sourceDomains.length / 4, 1);
  const evidenceDepth = Math.min(checked.evidenceCount / Math.max(checked.claimCount * 2, 1), 1);
  const coverage = checked.claims.filter(c=>c.type !== "opinion" && c.evidence.length > 0).length / checked.claimCount;
  return Math.round((sourceDiversity * 30 + evidenceDepth * 35 + coverage * 35) * 100) / 100;
}
