/**
 * PulseTriad — Interactive Chronometer & Posture Studio (ES2022, Zero Dependencies)
 */
import { renderChronometerTicks, renderPostureIcon } from "./diagrams.js";
import {
  POSTURE_CUES,
  POSTURE_ROUTINES,
  PROTOCOLS,
  breathsPerMin,
  buildPhaseSequence,
  computeArchiveSummary,
  cycleDurationSec,
  escapeHtml,
  exportSessionsCsv,
  formatClock,
  formatRatio,
  generateRecurringIcs,
  loadState,
  nextShiftWindow,
  sampleTimerState,
  saveState,
  totalDurationSec,
} from "./engine.js";

const mainEl = document.getElementById("main-content");
const overlayRoot = document.getElementById("overlay-root");
const toastRoot = document.getElementById("toast-root");
const announcer = document.getElementById("live-phase-announcer");
const soundBtn = document.getElementById("btn-sound");

const TICKS_SVG = renderChronometerTicks();
const CIRCUMFERENCE = 2 * Math.PI * 124;

let state = loadState(window.localStorage);

let ui = {
  tab: "chrono",
  protocolId: "box",
  cycles: 6,
  isRunning: false,
  elapsedSec: 0,
  lastTickMs: 0,
  lastPhaseKey: "",
  showCheckin: false,
  checkinFeeling: "Clear",
  zen: false,
  routineId: "desk-3",
  stepIdx: 0,
  stepRunning: false,
  stepElapsed: 0,
  stepLastMs: 0,
  overlay: null, // null | 'shortcuts' | 'clear_ledger'
};

let rafId = null;
let audioCtx = null;
let toastTimer = null;
let notifiedKeys = new Set();

function persist() {
  saveState(window.localStorage, state);
}

function getActiveProtocol() {
  const base = PROTOCOLS.find((p) => p.id === ui.protocolId) || PROTOCOLS[0];
  if (base.id === "custom") {
    return {
      ...base,
      inhale: state.customProtocol.inhale,
      holdIn: state.customProtocol.holdIn,
      exhale: state.customProtocol.exhale,
      holdOut: state.customProtocol.holdOut,
      ratioLabel: formatRatio(state.customProtocol),
    };
  }
  return base;
}

function showToast(msg) {
  clearTimeout(toastTimer);
  toastRoot.innerHTML = `<div class="toast" role="status">${escapeHtml(msg)}</div>`;
  toastTimer = setTimeout(() => {
    toastRoot.innerHTML = "";
  }, 4200);
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

/* Pure Web Audio API Harmonic Singing-Bowl Chime (Zero MP3 fetches) */
function playChime(phaseId) {
  if (!state.soundEnabled) return;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const freqMap = { inhale: 396, holdIn: 432, exhale: 329.63, holdOut: 293.66, complete: 528 };
    const freq = freqMap[phaseId] || 396;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const harm = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    harm.type = "sine";
    harm.frequency.setValueAtTime(freq * 2.0, now);
    const vol = Math.max(0.02, Math.min(0.45, Number(state.volume) || 0.25)) * 0.25;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (phaseId === "complete" ? 1.4 : 0.72));
    osc.connect(gain);
    harm.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    harm.start(now);
    osc.stop(now + 1.5);
    harm.stop(now + 1.5);
  } catch {
    // Graceful no-op when audio context is blocked
  }
}

function updateHeader() {
  soundBtn.textContent = state.soundEnabled ? "Sound On" : "Muted";
  document.body.classList.toggle("is-zen", ui.zen);
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const active = btn.dataset.nav === ui.tab;
    btn.classList.toggle("is-active", active);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
}

function patchDialVisuals() {
  const proto = getActiveProtocol();
  const snap = sampleTimerState(proto, ui.cycles, ui.elapsedSec);
  const circle = document.getElementById("dial-aperture");
  const outerRing = document.getElementById("dial-progress");
  const wordEl = document.getElementById("phase-word");
  const secEl = document.getElementById("phase-seconds");
  const subEl = document.getElementById("phase-sub");
  const cycleEl = document.getElementById("dial-cycle");
  const dotEl = document.getElementById("live-dot");
  const dotLabel = document.getElementById("live-dot-label");

  if (!circle || !outerRing) return;

  const r = 64 + ((snap.radiusScale - 0.44) / 0.52) * 42;
  circle.setAttribute("r", ui.elapsedSec === 0 && !ui.isRunning ? "84" : r.toFixed(2));
  circle.setAttribute("fill", snap.phase.color);
  circle.setAttribute("fill-opacity", snap.phase.id === "holdIn" ? "0.13" : "0.09");
  circle.setAttribute("stroke", snap.phase.color);

  const offset = CIRCUMFERENCE * (1 - snap.overallProgress);
  outerRing.setAttribute("stroke-dashoffset", offset.toFixed(2));
  outerRing.setAttribute("stroke", snap.phase.color);

  const cueLineEl = document.getElementById("dial-cue-caption");
  const isIdle = ui.elapsedSec === 0 && !ui.isRunning;
  if (wordEl) wordEl.textContent = isIdle ? "Ready" : snap.done ? "Complete" : snap.phase.label;
  if (secEl) secEl.textContent = isIdle ? formatClock(totalDurationSec(proto, ui.cycles)) : snap.done ? "0.0" : snap.phaseRemaining.toFixed(1);
  if (subEl) subEl.textContent = isIdle ? formatRatio(proto) : snap.done ? "Done" : `Cycle ${snap.cycle} of ${snap.totalCycles}`;
  if (cueLineEl) cueLineEl.textContent = isIdle ? `${proto.name} — press Space or Begin Reset.` : snap.done ? "Take one easy natural breath." : snap.phase.cue;
  if (cycleEl) cycleEl.textContent = `CYCLE ${snap.cycle} / ${snap.totalCycles}`;
  if (dotEl) dotEl.className = `dot-live ${ui.isRunning ? `is-${snap.phase.id}` : ""}`;
  if (dotLabel) dotLabel.textContent = ui.isRunning ? snap.phase.label : snap.done ? "Finished" : "Standing by";

  document.querySelectorAll("[data-phase-chip]").forEach((chip) => {
    chip.classList.toggle("is-current", ui.isRunning && chip.dataset.phaseChip === snap.phase.id);
  });

  const phaseKey = `${snap.cycle}:${snap.phase.id}`;
  if (ui.isRunning && phaseKey !== ui.lastPhaseKey && !snap.done) {
    ui.lastPhaseKey = phaseKey;
    playChime(snap.phase.id);
    announcer.textContent = `${snap.phase.label}, cycle ${snap.cycle} of ${snap.totalCycles}. ${snap.phase.cue}`;
    const cueObj = POSTURE_CUES[(snap.cycle - 1) % POSTURE_CUES.length];
    const cueArea = document.getElementById("cue-area");
    const cueText = document.getElementById("cue-text");
    const cueIcon = document.getElementById("cue-icon");
    if (cueArea) cueArea.textContent = cueObj.area;
    if (cueText) cueText.textContent = cueObj.cue;
    if (cueIcon) cueIcon.innerHTML = renderPostureIcon(cueObj.icon, 32);
  }
}

function tickLoop(nowMs) {
  if (ui.isRunning) {
    const dt = Math.max(0, (nowMs - ui.lastTickMs) / 1000);
    ui.lastTickMs = nowMs;
    const proto = getActiveProtocol();
    const total = totalDurationSec(proto, ui.cycles);
    ui.elapsedSec = Math.min(total, ui.elapsedSec + dt);
    if (ui.elapsedSec >= total) {
      ui.isRunning = false;
      ui.showCheckin = true;
      playChime("complete");
      announcer.textContent = "Session complete. Optional calm check-in ready.";
      render();
      return;
    }
    patchDialVisuals();
  }

  if (ui.stepRunning) {
    const dt = Math.max(0, (nowMs - ui.stepLastMs) / 1000);
    ui.stepLastMs = nowMs;
    const routine = POSTURE_ROUTINES.find((r) => r.id === ui.routineId) || POSTURE_ROUTINES[0];
    const step = routine.steps[ui.stepIdx];
    ui.stepElapsed += dt;
    if (ui.stepElapsed >= step.seconds) {
      playChime("inhale");
      if (ui.stepIdx < routine.steps.length - 1) {
        ui.stepIdx += 1;
        ui.stepElapsed = 0;
        render();
      } else {
        ui.stepRunning = false;
        ui.stepElapsed = 0;
        playChime("complete");
        state.sessions.unshift({
          id: `ses-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          protocolName: routine.title,
          durationSec: routine.steps.reduce((s, st) => s + st.seconds, 0),
          cycles: routine.steps.length,
          feeling: "Settled",
          note: "Guided desk posture reset",
        });
        persist();
        showToast(`Completed ${routine.title} — logged calmly.`);
        render();
      }
    } else {
      const remEl = document.getElementById("step-timer");
      const barEl = document.getElementById("step-bar");
      if (remEl) remEl.textContent = formatClock(Math.max(0, step.seconds - ui.stepElapsed));
      if (barEl) barEl.style.width = `${Math.min(100, (ui.stepElapsed / step.seconds) * 100).toFixed(1)}%`;
    }
  }

  if (ui.isRunning || ui.stepRunning) {
    rafId = window.requestAnimationFrame(tickLoop);
  } else {
    rafId = null;
  }
}

function ensureLoop() {
  if (rafId === null && (ui.isRunning || ui.stepRunning)) {
    rafId = window.requestAnimationFrame(tickLoop);
  }
}

function renderChronoView() {
  const proto = getActiveProtocol();
  const seq = buildPhaseSequence(proto);
  const snap = sampleTimerState(proto, ui.cycles, ui.elapsedSec);
  const cueObj = POSTURE_CUES[Math.max(0, snap.cycle - 1) % POSTURE_CUES.length];
  const nextShift = nextShiftWindow(state.shifts);
  const totalSec = totalDurationSec(proto, ui.cycles);

  const protocolRows = PROTOCOLS.map((p) => {
    const labelRatio = p.id === "custom" ? formatRatio(state.customProtocol) : p.ratioLabel;
    const isAct = p.id === ui.protocolId;
    return `
      <button type="button" class="protocol-row ${isAct ? "is-active" : ""}" data-action="select-protocol" data-pid="${p.id}">
        <span>
          <span class="protocol-name">${escapeHtml(p.name)}</span>
          <span class="protocol-sub">${escapeHtml(p.subtitle)}</span>
        </span>
        <span class="protocol-ratio">${escapeHtml(labelRatio)}</span>
      </button>
    `;
  }).join("");

  const customPanel = ui.protocolId === "custom"
    ? `
      <div class="editorial-panel">
        <p class="eyebrow">Custom Cadence Builder</p>
        <div class="custom-grid">
          ${[
            ["inhale", "Inhale", 1, 12],
            ["holdIn", "Hold", 0, 12],
            ["exhale", "Exhale", 1, 12],
            ["holdOut", "Rest", 0, 12],
          ]
            .map(
              ([k, label, min, max]) => `
            <div class="slider-field">
              <label for="cust-${k}"><span>${label}</span><span>${state.customProtocol[k]}s</span></label>
              <input id="cust-${k}" type="range" min="${min}" max="${max}" value="${state.customProtocol[k]}" data-custom="${k}">
            </div>`
            )
            .join("")}
        </div>
      </div>
    `
    : "";

  return `
    <div class="editorial-intro-row" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:14px;margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid var(--rule-light);">
      <div>
        <p class="eyebrow eyebrow-vermilion">Monograph 06 · Desk Recovery Studio</p>
        <h1 class="editorial-h1">Structured breath &amp; posture, without noise.</h1>
        <p class="editorial-lead">Zero streaks, zero points, zero badges. Step away from inbox tension with calibrated breathing and quiet anatomical cues.</p>
      </div>
      ${nextShift
        ? `<div class="next-reset-meta">
             <div style="text-transform:uppercase;color:var(--ink-muted);letter-spacing:0.1em;font-size:0.66rem;">Next Scheduled Reset</div>
             <strong>${escapeHtml(nextShift.shift.time)} · ${escapeHtml(nextShift.countdownLabel)}</strong>
           </div>`
        : ""}
    </div>

    <div class="studio-grid">
      <section class="dial-chamber" aria-label="Live breathing chronometer">
        <div class="chamber-top">
          <span class="phase-dot-pill">
            <span class="dot-live ${ui.isRunning ? `is-${snap.phase.id}` : ""}" id="live-dot"></span>
            <span id="live-dot-label">${ui.isRunning ? snap.phase.label : snap.done ? "Finished" : "Standing by"}</span>
          </span>
          <span id="dial-cycle">CYCLE ${snap.cycle} / ${snap.totalCycles}</span>
        </div>

        ${ui.showCheckin
          ? `
            <div class="checkin-box">
              <p class="eyebrow eyebrow-vermilion">Session Complete</p>
              <h2 style="font-family:var(--font-serif);margin:0 0 6px;font-size:1.45rem;">${formatClock(totalSec)} of ${escapeHtml(proto.name)}</h2>
              <p style="margin:0;color:var(--ink-secondary);font-size:0.88rem;">Optional reflection — logged quietly without scores or streaks.</p>
              <div class="feeling-row">
                ${["Clear", "Settled", "Rested", "Still Tense"]
                  .map((f) => `<button type="button" class="btn btn-sm ${ui.checkinFeeling === f ? "btn-solid" : "btn-muted"}" data-action="pick-feeling" data-feeling="${f}">${f}</button>`)
                  .join("")}
              </div>
              <input id="checkin-note" type="text" placeholder="Short note (optional, e.g. post-standup reset)" style="width:100%;max-width:340px;height:36px;padding:0 10px;border:1px solid var(--rule-strong);margin-bottom:12px;">
              <div class="row-actions" style="justify-content:center;">
                <button type="button" class="btn btn-vermilion btn-sm" data-action="save-session">Save to Ledger</button>
                <button type="button" class="btn btn-muted btn-sm" data-action="dismiss-checkin">Skip</button>
              </div>
            </div>
          `
          : `
            <div class="dial-stage">
              <svg class="dial-svg" viewBox="0 0 320 320" role="img" aria-label="Concentric breathing timer dial">
                ${TICKS_SVG}
                <circle cx="160" cy="160" r="124" fill="none" stroke="#E5E2D9" stroke-width="2"/>
                <circle id="dial-progress" cx="160" cy="160" r="124" fill="none" stroke="${snap.phase.color}" stroke-width="2.6"
                  stroke-dasharray="${CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${(CIRCUMFERENCE * (1 - snap.overallProgress)).toFixed(2)}"
                  transform="rotate(-90 160 160)"/>
                <circle id="dial-aperture" cx="160" cy="160" r="${ui.elapsedSec === 0 && !ui.isRunning ? "84" : (64 + ((snap.radiusScale - 0.44) / 0.52) * 42).toFixed(2)}"
                  fill="${snap.phase.color}" fill-opacity="0.09" stroke="${snap.phase.color}" stroke-width="1.6"/>
              </svg>
              <div class="dial-readout">
                <span class="phase-word" id="phase-word">${ui.elapsedSec === 0 && !ui.isRunning ? "Ready" : snap.done ? "Complete" : snap.phase.label}</span>
                <span class="phase-seconds" id="phase-seconds">${ui.elapsedSec === 0 && !ui.isRunning ? formatClock(totalSec) : snap.done ? "0.0" : snap.phaseRemaining.toFixed(1)}</span>
                <span class="phase-sub" id="phase-sub">${ui.elapsedSec === 0 && !ui.isRunning ? escapeHtml(formatRatio(proto)) : snap.done ? "Done" : `Cycle ${snap.cycle} of ${snap.totalCycles}`}</span>
              </div>
            </div>

            <p class="dial-cue-caption" id="dial-cue-caption">${ui.elapsedSec === 0 && !ui.isRunning ? `${escapeHtml(proto.name)} — press Space or Begin Reset.` : escapeHtml(snap.phase.cue)}</p>

            <div class="phase-strip">
              ${seq
                .map((ph) => `<span class="phase-chip ${ui.isRunning && snap.phase.id === ph.id ? "is-current" : ""}" data-phase-chip="${ph.id}">${escapeHtml(ph.label)} ${ph.duration}s</span>`)
                .join("")}
            </div>
          `}

        <div class="chamber-controls">
          <button type="button" class="btn ${ui.isRunning ? "btn-vermilion" : "btn-solid"}" data-action="toggle-run">${ui.isRunning ? "Pause" : ui.elapsedSec > 0 && !snap.done ? "Resume" : "Begin Reset"}</button>
          <button type="button" class="btn btn-muted" data-action="skip-phase" ${ui.showCheckin ? "disabled" : ""}>Skip Phase →</button>
          <button type="button" class="btn btn-muted" data-action="reset-timer">Reset</button>
          <button type="button" class="btn btn-muted" data-action="toggle-zen">${ui.zen ? "Exit Zen" : "Zen Mode"}</button>
        </div>
      </section>

      <aside class="rail-stack" aria-label="Cadence protocols and posture cue">
        <section class="editorial-panel editorial-panel-strong">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;">
            <p class="eyebrow" style="margin:0;">Cadence Index</p>
            <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted);">${breathsPerMin(proto)} b/min · ${formatClock(totalSec)}</span>
          </div>
          <div class="protocol-list">${protocolRows}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:10px;">
            <label for="cycle-range" style="font-family:var(--font-mono);font-size:0.72rem;text-transform:uppercase;color:var(--ink-muted);">Cycles: <strong>${ui.cycles}</strong></label>
            <input id="cycle-range" type="range" min="2" max="24" value="${ui.cycles}" style="width:150px;accent-color:#111210;">
          </div>
          <p style="margin:10px 0 0;font-size:0.82rem;color:var(--ink-secondary);">${escapeHtml(proto.note)}</p>
        </section>

        ${customPanel}

        <section class="editorial-panel">
          <p class="eyebrow">Synchronized Micro-Posture Cue</p>
          <div class="cue-card">
            <div class="cue-icon-box" id="cue-icon">${renderPostureIcon(cueObj.icon, 32)}</div>
            <div>
              <strong id="cue-area" style="font-family:var(--font-serif);font-size:1.05rem;display:block;margin-bottom:2px;">${escapeHtml(cueObj.area)}</strong>
              <span id="cue-text" style="font-size:0.84rem;color:var(--ink-secondary);">${escapeHtml(cueObj.cue)}</span>
            </div>
          </div>
        </section>

        <section class="editorial-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <label for="vol-slider" style="font-family:var(--font-mono);font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--ink-muted);">Harmonic Chime Level</label>
            <span style="font-family:var(--font-mono);font-size:0.74rem;">${Math.round(state.volume * 100)}%</span>
          </div>
          <input id="vol-slider" type="range" min="5" max="45" value="${Math.round(state.volume * 100)}" style="width:100%;accent-color:#1B5650;">
        </section>
      </aside>
    </div>
  `;
}

function renderPostureView() {
  const routine = POSTURE_ROUTINES.find((r) => r.id === ui.routineId) || POSTURE_ROUTINES[0];
  const step = routine.steps[ui.stepIdx] || routine.steps[0];
  const tabs = POSTURE_ROUTINES.map(
    (r) => `<button type="button" class="btn btn-sm ${r.id === ui.routineId ? "btn-solid" : "btn-muted"}" data-action="select-routine" data-rid="${r.id}">${escapeHtml(r.durationLabel)} · ${escapeHtml(r.title)}</button>`
  ).join("");

  return `
    <div style="margin-bottom:18px;">
      <p class="eyebrow eyebrow-vermilion">Ergonomic Sequence Player</p>
      <h1 class="editorial-h1">Desk Posture Reset Deck</h1>
      <p class="editorial-lead">Short, seated-friendly movements paired with steady breathing cues. Designed for camera-off breaks between calls.</p>
    </div>
    <div class="routine-tabs">${tabs}</div>

    <section class="routine-player" aria-label="Active posture step">
      <div class="player-diagram">${renderPostureIcon(step.icon, 64)}</div>
      <div>
        <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-vermilion);letter-spacing:0.1em;text-transform:uppercase;">Step ${ui.stepIdx + 1} of ${routine.steps.length} · ${escapeHtml(routine.target)}</div>
        <h2 style="font-family:var(--font-serif);margin:4px 0 6px;font-size:1.6rem;">${escapeHtml(step.name)}</h2>
        <p style="margin:0;color:var(--ink-secondary);font-size:0.9rem;">${escapeHtml(step.breathe)}</p>
        <div class="progress-track"><div class="progress-fill" id="step-bar" style="width:${Math.min(100, (ui.stepElapsed / step.seconds) * 100).toFixed(1)}%"></div></div>
      </div>
      <div class="row-actions">
        <span id="step-timer" style="font-family:var(--font-mono);font-size:1.45rem;font-weight:600;min-width:60px;text-align:right;font-variant-numeric:tabular-nums;">${formatClock(Math.max(0, step.seconds - ui.stepElapsed))}</span>
        <button type="button" class="btn ${ui.stepRunning ? "btn-vermilion" : "btn-solid"} btn-sm" data-action="step-toggle">${ui.stepRunning ? "Pause" : "Start"}</button>
        <button type="button" class="btn btn-muted btn-sm" data-action="step-next">Next →</button>
      </div>
    </section>

    <div class="step-grid">
      ${routine.steps
        .map(
          (st, idx) => `
        <button type="button" class="step-card ${idx === ui.stepIdx ? "is-current" : ""}" data-action="jump-step" data-idx="${idx}">
          <div class="cue-icon-box">${renderPostureIcon(st.icon, 28)}</div>
          <div>
            <div style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-muted);">0${idx + 1} · ${st.seconds}s</div>
            <strong style="font-family:var(--font-serif);font-size:1.05rem;display:block;margin:2px 0;">${escapeHtml(st.name)}</strong>
            <span style="font-size:0.82rem;color:var(--ink-secondary);display:block;">${escapeHtml(st.breathe)}</span>
            <span style="font-size:0.76rem;color:var(--ink-muted);display:block;margin-top:4px;">Safety: ${escapeHtml(st.safety)}</span>
          </div>
        </button>`
        )
        .join("")}
    </div>

    <div class="safety-note">
      <strong>Safety notice:</strong> These are gentle mobility prompts for desk discomfort, not medical treatment. Stop immediately if you experience sharp pain, numbness, tingling, or dizziness.
    </div>
  `;
}

function renderRhythmView() {
  const next = nextShiftWindow(state.shifts);
  const notifState = typeof Notification === "undefined" ? "unsupported" : Notification.permission;
  const protoOptions = PROTOCOLS.filter((p) => p.id !== "custom")
    .map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`)
    .join("");

  return `
    <div style="margin-bottom:18px;">
      <p class="eyebrow eyebrow-vermilion">Workday Cadence Blocks</p>
      <h1 class="editorial-h1">Quiet Shift Rhythm</h1>
      <p class="editorial-lead">Schedule calm reset windows around deep-work blocks. Export recurring weekday <code>.ics</code> blocks directly to your calendar so resets work offline.</p>
    </div>

    <div class="banner-quiet">
      <div>
        <div style="font-family:var(--font-mono);font-size:0.68rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--accent-teal);">Next Reset Window</div>
        <strong style="font-family:var(--font-serif);font-size:1.3rem;">${next ? `${escapeHtml(next.shift.time)} — ${escapeHtml(next.shift.label)} (${escapeHtml(next.countdownLabel)})` : "No active reset windows scheduled"}</strong>
      </div>
      <button type="button" class="btn btn-sm" data-action="enable-notifs" ${notifState === "granted" || notifState === "unsupported" ? "disabled" : ""}>
        ${notifState === "granted" ? "Browser Alerts On" : notifState === "unsupported" ? "Alerts Unsupported" : "Enable Quiet Alerts"}
      </button>
    </div>

    <form class="inline-form" id="shift-form">
      <div class="field">
        <label for="sh-time">Time</label>
        <input id="sh-time" name="time" type="time" value="11:30" required>
      </div>
      <div class="field" style="flex:1;min-width:180px;">
        <label for="sh-label">Reset Label</label>
        <input id="sh-label" name="label" type="text" placeholder="e.g. Pre-Demo Grounding" required>
      </div>
      <div class="field">
        <label for="sh-proto">Cadence</label>
        <select id="sh-proto" name="protocolId">${protoOptions}</select>
      </div>
      <button type="submit" class="btn btn-solid">Add Window</button>
    </form>

    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Time</th><th>Label</th><th>Cadence</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${state.shifts
            .map((s) => {
              const pName = PROTOCOLS.find((p) => p.id === s.protocolId)?.name || "Box Reset";
              return `<tr>
                <td style="font-family:var(--font-mono);font-weight:700;">${escapeHtml(s.time)}</td>
                <td>${escapeHtml(s.label)}</td>
                <td style="color:var(--ink-secondary);">${escapeHtml(pName)}</td>
                <td><button type="button" class="btn btn-sm ${s.enabled ? "btn-solid" : "btn-muted"}" data-action="toggle-shift" data-sid="${escapeHtml(s.id)}">${s.enabled ? "Active" : "Paused"}</button></td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="btn btn-muted btn-sm" data-action="dl-shift-ics" data-sid="${escapeHtml(s.id)}">Calendar (.ics)</button>
                    <button type="button" class="btn btn-muted btn-sm" data-action="delete-shift" data-sid="${escapeHtml(s.id)}">Remove</button>
                  </div>
                </td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderLedgerView() {
  const summary = computeArchiveSummary(state.sessions);
  const maxMin = Math.max(2, ...summary.days.map((d) => d.minutes));
  const chartW = 680;
  const chartH = 160;
  const barW = 54;
  const gap = 34;
  const startX = 48;

  const barsSvg = `
    <svg viewBox="0 0 ${chartW} ${chartH}" width="100%" height="160" role="img" aria-label="Seven day quiet reset minutes chart" style="display:block;">
      <line x1="20" y1="126" x2="${chartW - 20}" y2="126" stroke="#111210" stroke-width="1"/>
      ${summary.days
        .map((d, i) => {
          const x = startX + i * (barW + gap);
          const h = Math.max(d.minutes > 0 ? 6 : 2, (d.minutes / maxMin) * 92);
          const y = 126 - h;
          const fill = d.minutes > 0 ? "#1B5650" : "#D4D1C7";
          return `<g>
            <rect x="${x}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" fill="${fill}"/>
            <text x="${x + barW / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" fill="#44433E" font-family="ui-monospace,Menlo,monospace" font-size="11">${d.minutes > 0 ? `${d.minutes.toFixed(1)}m` : "—"}</text>
            <text x="${x + barW / 2}" y="146" text-anchor="middle" fill="#5F5E57" font-family="ui-monospace,Menlo,monospace" font-size="11">${escapeHtml(d.label)}</text>
          </g>`;
        })
        .join("")}
    </svg>
  `;

  return `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:18px;">
      <div>
        <p class="eyebrow eyebrow-vermilion">Anti-Gamification Archive</p>
        <h1 class="editorial-h1">Quiet Ledger</h1>
        <p class="editorial-lead">An honest record of pauses taken — no streak penalties, no scores, no guilt.</p>
      </div>
      <div class="row-actions">
        <button type="button" class="btn btn-muted btn-sm" data-action="export-csv">Export CSV</button>
        <button type="button" class="btn btn-muted btn-sm" data-action="export-json">Export JSON</button>
        <button type="button" class="btn btn-muted btn-sm" data-action="print-page">Print</button>
        <button type="button" class="btn btn-muted btn-sm" data-action="open-clear-confirm">Clear</button>
      </div>
    </div>

    <div class="kpi-row">
      <div class="kpi-cell"><div class="eyebrow">Pauses Logged</div><div class="kpi-val">${summary.totalSessions}</div></div>
      <div class="kpi-cell"><div class="eyebrow">Minutes Rested</div><div class="kpi-val">${summary.totalMinutes}</div></div>
      <div class="kpi-cell"><div class="eyebrow">Most Used Cadence</div><div class="kpi-val" style="font-size:1.35rem;padding-top:6px;">${escapeHtml(summary.topProtocol)}</div></div>
    </div>

    <section class="editorial-panel" style="margin-bottom:18px;">
      <p class="eyebrow">Last 7 Days · Calm Minutes</p>
      <div style="overflow-x:auto;">${barsSvg}</div>
    </section>

    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Date</th><th>Protocol / Sequence</th><th>Cycles</th><th>Duration</th><th>Post-State</th><th>Note</th></tr></thead>
        <tbody>
          ${state.sessions.length
            ? state.sessions
                .map(
                  (s) => `<tr>
                    <td style="font-family:var(--font-mono);">${escapeHtml(s.date)}</td>
                    <td><strong>${escapeHtml(s.protocolName)}</strong></td>
                    <td style="font-family:var(--font-mono);">${s.cycles}</td>
                    <td style="font-family:var(--font-mono);">${formatClock(s.durationSec)}</td>
                    <td>${escapeHtml(s.feeling || "—")}</td>
                    <td style="color:var(--ink-secondary);">${escapeHtml(s.note || "—")}</td>
                  </tr>`
                )
                .join("")
            : `<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--ink-muted);">No pauses logged yet. Complete a reset on the Chronometer to populate your quiet archive.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function renderOverlay() {
  if (!ui.overlay) {
    overlayRoot.innerHTML = "";
    return;
  }
  if (ui.overlay === "shortcuts") {
    overlayRoot.innerHTML = `
      <div class="overlay-backdrop" data-action="backdrop-close">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="sc-h">
          <div class="modal-head">
            <h2 id="sc-h" style="font-family:var(--font-serif);margin:0;font-size:1.25rem;">Keyboard Shortcuts</h2>
            <button type="button" class="btn btn-muted btn-sm" data-action="close-overlay" aria-label="Close">✕</button>
          </div>
          <div style="display:grid;gap:9px;font-family:var(--font-mono);font-size:0.8rem;">
            <div style="display:flex;justify-content:space-between;"><span>Start / Pause breath timer</span><strong>Space</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Reset current timer</span><strong>R</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Skip to next phase</span><strong>→</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Mute / Unmute harmonic chimes</span><strong>M</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Toggle Zen Focus mode</span><strong>F</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Switch tabs</span><strong>1 / 2 / 3 / 4</strong></div>
            <div style="display:flex;justify-content:space-between;"><span>Exit Zen / close dialog</span><strong>Esc</strong></div>
          </div>
        </div>
      </div>
    `;
  } else if (ui.overlay === "clear_ledger") {
    overlayRoot.innerHTML = `
      <div class="overlay-backdrop" data-action="backdrop-close">
        <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="cl-h">
          <div class="modal-head">
            <h2 id="cl-h" style="font-family:var(--font-serif);margin:0;font-size:1.25rem;">Clear Quiet Ledger?</h2>
            <button type="button" class="btn btn-muted btn-sm" data-action="close-overlay" aria-label="Close">✕</button>
          </div>
          <p style="margin:0 0 16px;color:var(--ink-secondary);font-size:0.9rem;">Removes all locally saved session notes from this browser.</p>
          <div class="row-actions" style="justify-content:flex-end;">
            <button type="button" class="btn btn-muted btn-sm" data-action="close-overlay">Cancel</button>
            <button type="button" class="btn btn-vermilion btn-sm" data-action="confirm-clear">Clear Sessions</button>
          </div>
        </div>
      </div>
    `;
  }
}

function render() {
  updateHeader();
  if (ui.tab === "chrono") mainEl.innerHTML = renderChronoView();
  else if (ui.tab === "posture") mainEl.innerHTML = renderPostureView();
  else if (ui.tab === "rhythm") mainEl.innerHTML = renderRhythmView();
  else mainEl.innerHTML = renderLedgerView();
  renderOverlay();
}

function skipPhase() {
  const proto = getActiveProtocol();
  const seq = buildPhaseSequence(proto);
  const snap = sampleTimerState(proto, ui.cycles, ui.elapsedSec);
  const cycDur = cycleDurationSec(proto);
  let target = (snap.cycle - 1) * cycDur;
  for (let i = 0; i <= snap.phaseIdx; i += 1) target += seq[i].duration;
  ui.elapsedSec = Math.min(totalDurationSec(proto, ui.cycles), target + 0.01);
  ui.lastPhaseKey = "";
  patchDialVisuals();
}

function toggleRun() {
  if (ui.showCheckin) return;
  const proto = getActiveProtocol();
  if (ui.elapsedSec >= totalDurationSec(proto, ui.cycles)) ui.elapsedSec = 0;
  ui.isRunning = !ui.isRunning;
  if (ui.isRunning) {
    ui.lastTickMs = performance.now();
    ui.lastPhaseKey = "";
    ensureLoop();
  }
  render();
}

document.addEventListener("click", async (ev) => {
  const el = ev.target.closest("[data-action],[data-nav],#btn-sound,#btn-zen-top,#btn-shortcuts,#brand-home");
  if (!el) return;

  if (el.id === "brand-home") {
    ev.preventDefault();
    ui.tab = "chrono";
    ui.zen = false;
    render();
    return;
  }
  if (el.id === "btn-sound") {
    state.soundEnabled = !state.soundEnabled;
    persist();
    updateHeader();
    showToast(state.soundEnabled ? "Harmonic chimes enabled." : "Chimes muted.");
    return;
  }
  if (el.id === "btn-zen-top") {
    ui.tab = "chrono";
    ui.zen = !ui.zen;
    render();
    return;
  }
  if (el.id === "btn-shortcuts") {
    ui.overlay = "shortcuts";
    renderOverlay();
    return;
  }
  if (el.dataset.nav) {
    ui.tab = el.dataset.nav;
    ui.zen = false;
    render();
    return;
  }

  const action = el.dataset.action;
  if (action === "backdrop-close" && ev.target === el) {
    ui.overlay = null;
    renderOverlay();
  } else if (action === "close-overlay") {
    ui.overlay = null;
    renderOverlay();
  } else if (action === "select-protocol") {
    ui.protocolId = el.dataset.pid;
    const p = getActiveProtocol();
    ui.cycles = p.defaultCycles;
    ui.isRunning = false;
    ui.elapsedSec = 0;
    ui.showCheckin = false;
    render();
  } else if (action === "toggle-run") {
    toggleRun();
  } else if (action === "skip-phase") {
    skipPhase();
  } else if (action === "reset-timer") {
    ui.isRunning = false;
    ui.elapsedSec = 0;
    ui.showCheckin = false;
    ui.lastPhaseKey = "";
    render();
  } else if (action === "toggle-zen") {
    ui.zen = !ui.zen;
    render();
  } else if (action === "pick-feeling") {
    ui.checkinFeeling = el.dataset.feeling;
    render();
  } else if (action === "save-session") {
    const proto = getActiveProtocol();
    const note = document.getElementById("checkin-note")?.value.trim() || "";
    state.sessions.unshift({
      id: `ses-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      protocolName: proto.name,
      durationSec: totalDurationSec(proto, ui.cycles),
      cycles: ui.cycles,
      feeling: ui.checkinFeeling,
      note,
    });
    persist();
    ui.showCheckin = false;
    ui.elapsedSec = 0;
    ui.zen = false;
    render();
    showToast("Saved quietly to ledger.");
  } else if (action === "dismiss-checkin") {
    ui.showCheckin = false;
    ui.elapsedSec = 0;
    render();
  } else if (action === "select-routine") {
    ui.routineId = el.dataset.rid;
    ui.stepIdx = 0;
    ui.stepElapsed = 0;
    ui.stepRunning = false;
    render();
  } else if (action === "step-toggle") {
    ui.stepRunning = !ui.stepRunning;
    if (ui.stepRunning) {
      ui.stepLastMs = performance.now();
      ensureLoop();
    }
    render();
  } else if (action === "step-next") {
    const routine = POSTURE_ROUTINES.find((r) => r.id === ui.routineId) || POSTURE_ROUTINES[0];
    ui.stepIdx = (ui.stepIdx + 1) % routine.steps.length;
    ui.stepElapsed = 0;
    render();
  } else if (action === "jump-step") {
    ui.stepIdx = Number(el.dataset.idx);
    ui.stepElapsed = 0;
    render();
  } else if (action === "toggle-shift") {
    const s = state.shifts.find((x) => x.id === el.dataset.sid);
    if (s) {
      s.enabled = !s.enabled;
      persist();
      render();
    }
  } else if (action === "delete-shift") {
    state.shifts = state.shifts.filter((x) => x.id !== el.dataset.sid);
    persist();
    render();
    showToast("Reset window removed.");
  } else if (action === "dl-shift-ics") {
    const s = state.shifts.find((x) => x.id === el.dataset.sid);
    if (s) {
      const pName = PROTOCOLS.find((p) => p.id === s.protocolId)?.name || "Box Reset";
      downloadFile(`pulsetriad-${s.time.replace(":", "")}.ics`, generateRecurringIcs(s, pName), "text/calendar;charset=utf-8");
      showToast(`Weekday .ics saved for ${s.time}.`);
    }
  } else if (action === "enable-notifs") {
    if (typeof Notification !== "undefined") {
      const perm = await Notification.requestPermission();
      showToast(perm === "granted" ? "Quiet browser alerts enabled." : "Notifications declined — use .ics invites instead.");
      render();
    }
  } else if (action === "export-csv") {
    downloadFile("pulsetriad-ledger.csv", exportSessionsCsv(state.sessions), "text/csv;charset=utf-8");
    showToast("Exported formula-safe CSV ledger.");
  } else if (action === "export-json") {
    downloadFile("pulsetriad-ledger.json", JSON.stringify(state.sessions, null, 2), "application/json");
    showToast("Exported JSON archive.");
  } else if (action === "print-page") {
    window.print();
  } else if (action === "open-clear-confirm") {
    ui.overlay = "clear_ledger";
    renderOverlay();
  } else if (action === "confirm-clear") {
    state.sessions = [];
    persist();
    ui.overlay = null;
    render();
    showToast("Ledger cleared.");
  }
});

document.addEventListener("input", (ev) => {
  if (ev.target.id === "cycle-range") {
    ui.cycles = Number(ev.target.value);
    ui.isRunning = false;
    ui.elapsedSec = 0;
    render();
  } else if (ev.target.id === "vol-slider") {
    state.volume = Number(ev.target.value) / 100;
    persist();
    render();
  } else if (ev.target.dataset.custom) {
    state.customProtocol[ev.target.dataset.custom] = Number(ev.target.value);
    persist();
    ui.isRunning = false;
    ui.elapsedSec = 0;
    render();
  }
});

document.addEventListener("submit", (ev) => {
  if (ev.target.id === "shift-form") {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const time = String(fd.get("time") || "").trim();
    const label = String(fd.get("label") || "").trim();
    const protocolId = String(fd.get("protocolId") || "box");
    if (!time || label.length < 2) {
      showToast("Provide a valid time and label.");
      return;
    }
    state.shifts.push({ id: `sh-${Date.now()}`, time, label, protocolId, enabled: true });
    state.shifts.sort((a, b) => a.time.localeCompare(b.time));
    persist();
    render();
    showToast(`Added ${time} reset window.`);
  }
});

document.addEventListener("keydown", (ev) => {
  const inField = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
  if (ev.key === "Escape") {
    if (ui.overlay) { ui.overlay = null; renderOverlay(); return; }
    if (ui.zen) { ui.zen = false; render(); return; }
  }
  if (inField) return;
  if (ev.key === " " && ui.tab === "chrono") { ev.preventDefault(); toggleRun(); }
  else if (ev.key.toLowerCase() === "r" && ui.tab === "chrono") { ui.isRunning = false; ui.elapsedSec = 0; ui.showCheckin = false; render(); }
  else if (ev.key === "ArrowRight" && ui.tab === "chrono") { skipPhase(); }
  else if (ev.key.toLowerCase() === "m") { state.soundEnabled = !state.soundEnabled; persist(); updateHeader(); showToast(state.soundEnabled ? "Chimes on." : "Muted."); }
  else if (ev.key.toLowerCase() === "f") { ui.tab = "chrono"; ui.zen = !ui.zen; render(); }
  else if (ev.key === "?") { ui.overlay = "shortcuts"; renderOverlay(); }
  else if (ev.key === "1") { ui.tab = "chrono"; ui.zen = false; render(); }
  else if (ev.key === "2") { ui.tab = "posture"; ui.zen = false; render(); }
  else if (ev.key === "3") { ui.tab = "rhythm"; ui.zen = false; render(); }
  else if (ev.key === "4") { ui.tab = "ledger"; ui.zen = false; render(); }
});

// Quiet opt-in browser shift reminder checker (once every 30s)
setInterval(() => {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const dayKey = `${now.toISOString().slice(0, 10)}:${hhmm}`;
  for (const s of state.shifts) {
    if (s.enabled && s.time === hhmm && !notifiedKeys.has(dayKey + s.id)) {
      notifiedKeys.add(dayKey + s.id);
      new Notification("PulseTriad — Quiet Reset", { body: `${s.label} — step back for 3 steady minutes.` });
    }
  }
}, 30000);

render();
