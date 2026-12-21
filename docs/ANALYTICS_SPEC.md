# YouTube analytics specification

## Core reporting
Capture per-video and per-channel observations with observation timestamp, reporting window, timezone, source API and completeness marker. Metrics include views, estimated minutes watched, average view duration, average percentage viewed where available, impressions, impressions click-through rate where available, likes, comments, shares, subscribers gained/lost where available, traffic-source breakdown and audience retention curve where available.

## Interpretation
- Compare videos at matched age windows (first 24h, 7d, 28d); do not compare partial windows with complete windows.
- Segment by channel, format, duration band, topic cluster and publishing cohort.
- CTR is conditional on impressions and traffic source; interpret with retention and satisfaction signals.
- First 30-second retention, average percentage viewed, completion and returning viewers help diagnose pacing and audience fit.
- Use experiments with one major variable at a time where practical. Record hypothesis, variant, sample window and outcome.
- Never fabricate or extrapolate missing metrics. Clearly label unavailable/estimated values.
- Analytics never automatically override editorial safety, rights or human approval.
