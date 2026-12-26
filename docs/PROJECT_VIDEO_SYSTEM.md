# Project Video System (Prompt 18)

`ProjectVideo` (+ `useVideoVisibility`).

- **demo** (default): native `<video controls preload="metadata" playsInline>`, poster, optional `<track kind="captions">`, `aria-describedby` description for silent demonstrations, transcript `<details>`. No autoplay; no audio unless the visitor plays it.
- **decorative**: muted, `loop`, no native controls, **visible Play/Pause button** (`aria-pressed`). Plays only while ≥35% in view, never under reduced motion, pauses on tab hidden / any active scroll lock (modal, route transition) and when another decorative video starts (only one at a time). Autoplay rejection is caught (stays paused with the control visible).
- Failed video falls back to its poster or renders nothing — never a broken player.
- Validation: audio without captions/transcript → warning; silent demo without description → info; decorative with audio → error.
- No real project videos exist yet; the playground generates a silent clip in-browser with `MediaRecorder` (dev only).
