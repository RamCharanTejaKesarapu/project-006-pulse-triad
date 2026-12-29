# PulseTriad

High-contrast editorial **breath-and-posture reset studio** for remote knowledge workers — engineered with zero noisy gamification, zero streaks, and zero external trackers (`P365-006-2026-12-31`).

## Features
- **Live Breath Chronometer**: Sculptural 60-tick Braun-inspired SVG aperture animated at 60fps via `requestAnimationFrame` with natural `sine-in-out` easing, live phase countdown, cycle tracking, and **Zen Focus Mode** (`F`).
- **Synthesized Web Audio Chimes**: Pure local harmonic singing-bowl tones (distinct soft pitch per phase, zero audio file downloads, toggle mute `M` + volume slider).
- **6 Cadence Protocols + Custom Builder**: Box Reset (`4·4·4·4`), Physiological Sigh (`3·1·6·0`), Coherent Resonance (`5·0·5·0`), 4-7-8 Unwind (`4·7·8·0`), Eye & Jaw 20-20-20 (`3·2·5·2`), and Custom Cadence Builder (`0–12s` per phase).
- **Guided Desk Posture Reset Deck**: 3-, 5-, and 8-minute timed sequences with original minimalist SVG anatomy diagrams, breathing prompts, and safety guidance.
- **Quiet Shift Scheduler**: Daily workday reset slots with live next-window countdown, optional opt-in browser notifications, CRUD management, and recurring weekday `.ics` calendar exports (`MO–FR`).
- **Calm Session Ledger**: Anti-gamification 7-day cadence plot (no points/streaks), post-session calm check-in, quick-log, formula-safe CSV/JSON exports, and print view.

## Verification
```bash
node --check app.js && node --check engine.js && node --check diagrams.js
node --test tests/engine.test.mjs
python3 -m http.server 8080
```

## Documentation
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
- [REQUIREMENTS.md](./REQUIREMENTS.md)
- [PROJECT_SCOPE.md](./PROJECT_SCOPE.md)
- [FEATURE_LIST.md](./FEATURE_LIST.md)
- [USER_ROLES.md](./USER_ROLES.md)
- [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md)
- [IMPLEMENTATION_REPORT.md](./IMPLEMENTATION_REPORT.md)

## License
MIT © Project 365 Studio
