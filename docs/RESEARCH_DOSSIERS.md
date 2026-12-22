# Evidence-first research dossiers

The API exposes an authenticated, non-publishing validator at `POST /api/research/validate`.

The request is a JSON dossier with:
- `channel`: `islamic`, `kids`, or `discovery`
- `title` and `thesis`
- `claims[]`: claim text, type, and evidence records
- each evidence record: public HTTPS URL, title, publisher, excerpt, and optional publication date
- Islamic claims additionally require a source type and exact reference; hadith claims require a grade
- kids dossiers require an explicit original lyrics, melody, music, character and visual plan

Discovery factual claims require at least two different source hosts. Local/private URLs and non-HTTPS evidence links are rejected. The returned score measures dossier completeness and source diversity; it is not a truth score and does not verify the source contents.

Example:
```json
{
  "channel": "discovery",
  "title": "A researched topic",
  "thesis": "The central question this episode will investigate.",
  "claims": [{
    "text": "A factual claim that needs verification.",
    "type": "fact",
    "evidence": [
      {"url":"https://source-one.example/report","title":"Report title","publisher":"Publisher One","excerpt":"Relevant excerpt."},
      {"url":"https://source-two.example/study","title":"Study title","publisher":"Publisher Two","excerpt":"Independent supporting excerpt."}
    ]
  }]
}
```

The endpoint does not generate scripts, fetch webpages, certify citations, or approve publication. A human editor must inspect each cited source and claim. A passing dossier is not publishable by itself.
