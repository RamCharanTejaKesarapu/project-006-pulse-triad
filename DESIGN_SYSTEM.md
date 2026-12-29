# Design System — PulseTriad (`P365-006-2026-12-31`)

## 1. Visual Direction & Editorial Identity
- **Product Name**: PulseTriad
- **Industry**: HealthTech (Remote Knowledge Workers)
- **Visual Grammar**: `high_contrast_editorial_media` (`light` — stark gallery bone paper, crisp editorial rules, surgical black ink, Braun chronometer geometry). Completely distinct from Chronos Grid (dark SaaS), LedgerLens (Swiss finance white/blue), WattAtlas (dark lime/slate), Kiln & Crumb (warm linen bakery), and DiffHearth (Prussian blueprint navy).
- **Anti-Gamification Ethos**: Zero points, zero streaks, zero confetti, zero purple wellness gradients, zero fake AI avatars. Every pixel exists to lower cognitive load and steady breathing.

## 2. Semantic Color Palette (Verified Contrast >= 4.5:1)
| Token | Hex | Usage | Contrast |
| :--- | :--- | :--- | :--- |
| `--bg-paper` | `#F6F4EF` | Calm warm gallery alabaster canvas | `#111210` = **16.9:1** (AAA) |
| `--bg-surface` | `#FFFFFF` | Pure crisp editorial plates & timer chamber | `#111210` = **18.7:1** (AAA) |
| `--bg-inset` | `#ECEAE3` | Secondary controls, subtle chips, table header | `#111210` = **15.5:1** (AAA) |
| `--ink-primary` | `#111210` | Stark editorial headlines, live timer numerals | — |
| `--ink-secondary` | `#44433E` | Descriptions, anatomical cues, metadata | vs `#FFFFFF` = **9.8:1** (AAA) |
| `--ink-muted` | `#5F5E57` | Labels, eyebrows, subtle timestamps | vs `#F6F4EF` = **6.0:1** (AA+) |
| `--rule-light` | `#D4D1C7` | Hairline 1px editorial dividers | Structural |
| `--rule-strong` | `#111210` | High-contrast magazine section rules (1px / 2px) | Structural |
| `--accent-vermilion` | `#B83825` | Active Hold phase, primary Play pulse cue | vs `#FFFFFF` = **5.8:1** (AA+) |
| `--accent-teal` | `#1B5650` | Exhale / recovery / botanical grounding | vs `#FFFFFF` = **8.3:1** (AAA) |
| `--accent-slate` | `#2B3E4F` | Optical/posture secondary calm cue | vs `#FFFFFF` = **10.9:1** (AAA) |

## 3. Typography Pairing (Zero External CDNs / Zero Trackers)
- **Editorial Serif**: `'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif` — magazine headlines, active phase word (`Inhale`, `Hold`, `Exhale`, `Rest`), calm posture guidance.
- **Grotesque UI Sans**: `-apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', Arial, sans-serif` — dense crisp labels, buttons, descriptions.
- **Chronometer Mono**: `ui-monospace, 'SFMono-Regular', Menlo, Monaco, Consolas, monospace` — `tabular-nums` phase countdowns, ratios (`4·4·4·4`), durations, shift schedule times.

## 4. Sculptural Motion & Accessibility
- Smooth 60fps SVG concentric breath aperture driven by `requestAnimationFrame` with exact phase interpolation (`sine-in-out` easing mimicking natural lung mechanics!).
- Full `@media (prefers-reduced-motion: reduce)` switches ring motion to crisp stepped arcs without disorienting expansion.
- Keyboard-first: `Space` play/pause, `R` reset, `→` skip phase, `M` mute harmonic Web Audio chime, `F` toggle Zen Focus mode, `1–4` switch views, `Esc` exit Zen/modal, `?` shortcuts.
- Zero external assets, strict CSP (`default-src 'self'`), full `escapeHtml` XSS defense, CSV formula neutralization, accessible ARIA live phase announcements (polite, rate-limited to phase transitions — never spamming screen readers every frame!).
