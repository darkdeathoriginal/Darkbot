# Darkbot film

`darkbot.mp4`: 44.5 s, 1920x1080, 60 fps, with sound.

The idea: every Darkbot command starts with a dot, so one dot carries the whole film.
It becomes the full stop, the `.ping` prefix, the O in DARKBOT, a slash, a download bar,
a play button, a moon and a QR code.

## Change it

```bash
cd promo
npm install          # also needs Playwright with Chromium, ffmpeg, python3 and numpy
npm run preview      # then open http://localhost:4173/?play  (no sound)
npm run render       # writes darkbot.mp4
```

- `index.html`: type, colours and layout
- `film.mjs`: the timeline. 120 BPM, one beat is 0.5 s, times are in seconds
- `score.py`: the soundtrack, synthesised from scratch (no samples)
- `render.mjs`: frame capture, motion blur and encoding

The QR code in the video opens the GitHub repository. It is not a Telegram login code.
