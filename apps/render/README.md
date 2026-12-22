# Ephemeral render worker

A fresh GitHub-hosted Ubuntu runner creates the final MP4 in a temporary workspace. FFmpeg builds channel-specific 1280×720 H.264 scenes, joins them, adds an audio track (silence for smoke tests; a supplied voiceover for production), validates the final file with FFprobe and computes SHA-256. Temporary scene files are deleted after rendering.

## Manifest
```json
{
  "channel": "discovery",
  "title": "A New Beginning",
  "scenes": [
    {"heading":"The first step","caption":"Small actions create momentum.","duration":5,"background":"#17253b"},
    {"heading":"Build consistency","caption":"Progress compounds when you keep going.","duration":5,"background":"#334e68"}
  ],
  "voiceoverPath": null
}
```

Background colours must belong to the selected channel palette. Each scene is 2–30 seconds; a job is at most 10 minutes. Voiceover paths must remain inside the job workspace. The first renderer uses safe text-led scenes and original copy; it does not claim to generate cinematic footage or AI animation. Future visual adapters must supply licensed scene media and pass the same QC/rights gates.

Run from `apps/render`:
`node src/cli.js ./manifest.json ./output`

No R2, Actions artifact, persistent media bucket, GPU or local PC rendering is required. The final file is intended for direct private YouTube upload by a later integration stage.

## Editorial package rendering
A validated editorial package can be rendered directly with:
`node src/render-package-cli.js ./editorial-package.json ./output`

The bridge runs the channel editorial validator before converting storyboard scenes into the current text-led FFmpeg manifest. It does not create images, animation, narration or music; provide an approved voiceover file in a future runner integration to replace the current silent audio fallback. The kids and Islamic validation gates remain mandatory.
