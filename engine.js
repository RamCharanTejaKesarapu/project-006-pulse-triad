/**
 * PulseTriad — Pure Breath & Posture Timing Engine (ES2022, Zero Dependencies)
 * Shared between browser UI (app.js) and automated Node unit tests (tests/engine.test.mjs).
 */

export const STORAGE_KEY = "pulsetriad_state_v1";
export const SCHEMA_VERSION = 1;

export const PROTOCOLS = Object.freeze([
  {
    id: "box",
    name: "Box Reset",
    subtitle: "Steady focus before deep work",
    ratioLabel: "4 · 4 · 4 · 4",
    inhale: 4,
    holdIn: 4,
    exhale: 4,
    holdOut: 4,
    defaultCycles: 6,
    tone: "slate",
    note: "Symmetrical cadence equalizes autonomic tone between high-context meetings.",
  },
  {
    id: "sigh",
    name: "Physiological Sigh",
    subtitle: "Fast nervous-system down-shift",
    ratioLabel: "3 · 1 · 6 · 0",
    inhale: 3,
    holdIn: 1,
    exhale: 6,
    holdOut: 0,
    defaultCycles: 8,
    tone: "teal",
    note: "Double-sniff peak inhale (top off at hold) followed by a slow, unforced nasal or pursed-lip exhale.",
  },
  {
    id: "coherent",
    name: "Coherent Resonance",
    subtitle: "6 breaths / min equilibrium",
    ratioLabel: "5 · 0 · 5 · 0",
    inhale: 5,
    holdIn: 0,
    exhale: 5,
    holdOut: 0,
    defaultCycles: 12,
    tone: "teal",
    note: "Continuous wavelike rhythm supporting heart-rate variability and sustained concentration.",
  },
  {
    id: "unwind",
    name: "4-7-8 Unwind",
    subtitle: "Post-meeting tension release",
    ratioLabel: "4 · 7 · 8 · 0",
    inhale: 4,
    holdIn: 7,
    exhale: 8,
    holdOut: 0,
    defaultCycles: 4,
    tone: "vermilion",
    note: "Extended exhale encourages vagal settling. Keep breath effortless and stop if light-headed.",
  },
  {
    id: "optical",
    name: "Eye & Jaw 20-20-20",
    subtitle: "Screen-fatigue horizon reset",
    ratioLabel: "3 · 2 · 5 · 2",
    inhale: 3,
    holdIn: 2,
    exhale: 5,
    holdOut: 2,
    defaultCycles: 5,
    tone: "slate",
    note: "Shift gaze toward an object 20 feet away, unstick tongue from palate, and let your jaw hang slightly.",
  },
  {
    id: "custom",
    name: "Custom Cadence",
    subtitle: "Dial your own comfortable timing",
    ratioLabel: "Custom",
    inhale: 4,
    holdIn: 2,
    exhale: 6,
    holdOut: 0,
    defaultCycles: 6,
    tone: "vermilion",
    note: "Keep total breath comfortable with zero strain. Adjust any phase between 0 and 12 seconds.",
  },
]);

export const POSTURE_CUES = Object.freeze([
  { id: "crown", area: "Cervical Spine", icon: "crown", cue: "Stack ears gently over shoulders; lengthen the back of your neck by a centimeter." },
  { id: "shoulders", area: "Upper Trapezius", icon: "shoulders", cue: "Exhale and drop shoulder blades diagonally down toward your back pockets." },
  { id: "jaw", area: "Jaw & Tongue", icon: "jaw", cue: "Rest your tongue lightly behind lower teeth and create space between your molars." },
  { id: "thoracic", area: "Thoracic Ribcage", icon: "thoracic", cue: "Widen your collarbones laterally without flaring your lower ribs upward." },
  { id: "wrists", area: "Wrists & Forearms", icon: "wrists", cue: "Unhook fingers from the keyboard, open palms skyward, and roll thumbs gently outward." },
  { id: "eyes", area: "Visual Horizon", icon: "eyes", cue: "Lift focus past the monitor bezel onto a distant window edge or matte wall." },
]);

export const POSTURE_ROUTINES = Object.freeze([
  {
    id: "desk-3",
    title: "Three-Minute Acute Reset",
    durationLabel: "3 min",
    target: "Neck, jaw, and screen fatigue",
    steps: [
      { id: "s1", name: "Seated Chin Glide", icon: "crown", seconds: 45, breathe: "Inhale tall · Exhale draw chin straight back", safety: "Keep gaze level; avoid tipping head down." },
      { id: "s2", name: "Shoulder Blade Drop", icon: "shoulders", seconds: 45, breathe: "Inhale lift gently · Long exhale drop & soften", safety: "Stop if pinching occurs at the top of either shoulder." },
      { id: "s3", name: "20-Foot Horizon Gaze", icon: "eyes", seconds: 45, breathe: "Blink softly three times on every exhale", safety: "Soften brow and avoid squinting into bright glare." },
      { id: "s4", name: "Jaw Unclench & Sigh", icon: "jaw", seconds: 45, breathe: "Double inhale through nose · Slow sigh out", safety: "Keep jaw movement passive without forcing wide." },
    ],
  },
  {
    id: "desk-5",
    title: "Five-Minute Triad Sequence",
    durationLabel: "5 min",
    target: "Full upper body & breath equilibrium",
    steps: [
      { id: "t1", name: "Thoracic Open Book", icon: "thoracic", seconds: 60, breathe: "Inhale expand side ribs · Exhale rotate gently", safety: "Anchor hips forward on the chair seat." },
      { id: "t2", name: "Ear-to-Shoulder Ease", icon: "crown", seconds: 60, breathe: "Switch sides after 30s; steady nasal rhythm", safety: "Never pull firmly on the side of your head." },
      { id: "t3", name: "Wrist Flexor Unwind", icon: "wrists", seconds: 60, breathe: "Extend palm forward gently; 30s per side", safety: "Back off immediately on tingling or numbness." },
      { id: "t4", name: "Seated Hip Figure-Four", icon: "shoulders", seconds: 60, breathe: "Switch ankle after 30s; lengthen lower back", safety: "Keep flexed ankle aligned to protect the knee." },
      { id: "t5", name: "Coherent Settling", icon: "eyes", seconds: 60, breathe: "5 seconds in · 5 seconds out, hands resting", safety: "Allow eyes to rest half-closed or distant." },
    ],
  },
  {
    id: "desk-8",
    title: "Eight-Minute Shutdown Transition",
    durationLabel: "8 min",
    target: "End-of-workday cognitive offload",
    steps: [
      { id: "e1", name: "Standing Ribcage Reach", icon: "thoracic", seconds: 90, breathe: "Reach upward on inhale · Sway softly on exhale", safety: "Soften knees slightly so lower back stays neutral." },
      { id: "e2", name: "Shoulder Pendulum", icon: "shoulders", seconds: 90, breathe: "Unwind forward and backward rolls evenly", safety: "Keep jaw unclenched while arms hang heavy." },
      { id: "e3", name: "Forearm Shakeout", icon: "wrists", seconds: 90, breathe: "Loose wrists for 45s, palm prayer stretch 45s", safety: "Keep elbows soft and below shoulder height." },
      { id: "e4", name: "Horizon Decompression", icon: "eyes", seconds: 90, breathe: "Track distant shapes slowly left to right", safety: "Avoid abrupt head snaps." },
      { id: "e5", name: "Quiet 4-7-8 Closure", icon: "crown", seconds: 120, breathe: "Unwind ratio · Release tomorrow's checklist", safety: "Resume normal breath if any dizziness appears." },
    ],
  },
]);

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatRatio(protocol) {
  return `${protocol.inhale} · ${protocol.holdIn} · ${protocol.exhale} · ${protocol.holdOut}`;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, "0")}`;
}

export function buildPhaseSequence(protocol) {
  const phases = [
    { id: "inhale", label: "Inhale", cue: "Draw air quietly through the nose", duration: Math.max(0, Number(protocol.inhale) || 0), color: "#111210" },
    { id: "holdIn", label: "Hold", cue: protocol.id === "sigh" ? "Take one short top-off sip of air" : "Pause softly without locking the throat", duration: Math.max(0, Number(protocol.holdIn) || 0), color: "#B83825" },
    { id: "exhale", label: "Exhale", cue: "Lengthen the release; drop shoulders", duration: Math.max(0, Number(protocol.exhale) || 0), color: "#1B5650" },
    { id: "holdOut", label: "Rest", cue: "Allow stillness before the next breath", duration: Math.max(0, Number(protocol.holdOut) || 0), color: "#5F5E57" },
  ];
  const active = phases.filter((p) => p.duration > 0);
  return active.length > 0 ? active : [phases[0]];
}

export function cycleDurationSec(protocol) {
  return buildPhaseSequence(protocol).reduce((sum, p) => sum + p.duration, 0);
}

export function totalDurationSec(protocol, cycles) {
  return Math.max(1, Math.floor(Number(cycles) || 1)) * cycleDurationSec(protocol);
}

export function breathsPerMin(protocol) {
  const dur = cycleDurationSec(protocol);
  return dur > 0 ? Number((60 / dur).toFixed(1)) : 0;
}

function easeSineInOut(t) {
  const c = Math.max(0, Math.min(1, t));
  return 0.5 - 0.5 * Math.cos(Math.PI * c);
}

export function sampleTimerState(protocol, cycles, elapsedSec) {
  const seq = buildPhaseSequence(protocol);
  const safeCycles = Math.max(1, Math.floor(Number(cycles) || 1));
  const cycDur = seq.reduce((sum, p) => sum + p.duration, 0);
  const totalDur = safeCycles * cycDur;
  const elapsed = Math.max(0, Number(elapsedSec) || 0);

  if (elapsed >= totalDur) {
    return {
      done: true,
      cycle: safeCycles,
      totalCycles: safeCycles,
      phase: seq[seq.length - 1],
      phaseIdx: seq.length - 1,
      phaseElapsed: seq[seq.length - 1].duration,
      phaseRemaining: 0,
      phaseProgress: 1,
      overallProgress: 1,
      remainingTotal: 0,
      radiusScale: 0.44,
    };
  }

  const cycleIdx = Math.floor(elapsed / cycDur);
  let within = elapsed - cycleIdx * cycDur;
  let phaseIdx = 0;
  for (let i = 0; i < seq.length; i += 1) {
    if (within < seq[i].duration) {
      phaseIdx = i;
      break;
    }
    within -= seq[i].duration;
  }

  const phase = seq[phaseIdx];
  const progress = phase.duration > 0 ? Math.min(1, within / phase.duration) : 1;
  const eased = easeSineInOut(progress);

  let radiusScale = 0.44;
  if (phase.id === "inhale") radiusScale = 0.44 + 0.52 * eased;
  else if (phase.id === "holdIn") radiusScale = 0.96;
  else if (phase.id === "exhale") radiusScale = 0.96 - 0.52 * eased;
  else radiusScale = 0.44;

  return {
    done: false,
    cycle: cycleIdx + 1,
    totalCycles: safeCycles,
    phase,
    phaseIdx,
    phaseElapsed: within,
    phaseRemaining: Math.max(0, phase.duration - within),
    phaseProgress: progress,
    overallProgress: totalDur > 0 ? elapsed / totalDur : 0,
    remainingTotal: Math.max(0, totalDur - elapsed),
    radiusScale,
  };
}

export function createSeedState(nowIso = "2026-12-31T09:00:00Z") {
  const baseDate = nowIso.slice(0, 10);
  const shiftDay = (offset) => {
    const dt = new Date(`${baseDate}T12:00:00Z`);
    dt.setUTCDate(dt.getUTCDate() + offset);
    return dt.toISOString().slice(0, 10);
  };
  return {
    schemaVersion: SCHEMA_VERSION,
    soundEnabled: true,
    volume: 0.25,
    customProtocol: { inhale: 4, holdIn: 2, exhale: 6, holdOut: 0, cycles: 6 },
    shifts: [
      { id: "sh-1", time: "10:30", label: "Post-Standup Reset", protocolId: "box", enabled: true },
      { id: "sh-2", time: "13:15", label: "Pre-Afternoon Focus", protocolId: "coherent", enabled: true },
      { id: "sh-3", time: "15:45", label: "Optical & Wrist Break", protocolId: "optical", enabled: true },
      { id: "sh-4", time: "18:00", label: "Shutdown Transition", protocolId: "unwind", enabled: false },
    ],
    sessions: [
      { id: "ses-1", date: shiftDay(-6), protocolName: "Box Reset", durationSec: 128, cycles: 8, feeling: "Clear", note: "Before architecture review" },
      { id: "ses-2", date: shiftDay(-5), protocolName: "Physiological Sigh", durationSec: 100, cycles: 10, feeling: "Settled", note: "Back-to-back call block" },
      { id: "ses-3", date: shiftDay(-4), protocolName: "Coherent Resonance", durationSec: 180, cycles: 18, feeling: "Rested", note: "Late afternoon dip" },
      { id: "ses-4", date: shiftDay(-3), protocolName: "Eye & Jaw 20-20-20", durationSec: 96, cycles: 8, feeling: "Clear", note: "After spreadsheet audit" },
      { id: "ses-5", date: shiftDay(-2), protocolName: "4-7-8 Unwind", durationSec: 152, cycles: 8, feeling: "Rested", note: "End of sprint handoff" },
      { id: "ses-6", date: shiftDay(-1), protocolName: "Box Reset", durationSec: 160, cycles: 10, feeling: "Settled", note: "Morning desk setup" },
    ],
  };
}

export function nextShiftWindow(shifts, now = new Date()) {
  const active = (shifts || []).filter((s) => s.enabled && /^\d{2}:\d{2}$/.test(s.time));
  if (!active.length) return null;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const mapped = active.map((s) => {
    const [hh, mm] = s.time.split(":").map(Number);
    const slotMin = hh * 60 + mm;
    const diffMin = slotMin > nowMin ? slotMin - nowMin : 1440 - nowMin + slotMin;
    return { shift: s, diffMin, isTomorrow: slotMin <= nowMin };
  });
  mapped.sort((a, b) => a.diffMin - b.diffMin);
  const next = mapped[0];
  const hrs = Math.floor(next.diffMin / 60);
  const mins = next.diffMin % 60;
  return {
    ...next,
    countdownLabel: hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`,
  };
}

function escapeIcs(text) {
  return String(text || "")
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll("\n", "\\n");
}

export function generateRecurringIcs(shift, protocolName = "Breath & Posture Reset") {
  const [hh, mm] = String(shift.time || "10:30").split(":").map((n) => String(Number(n) || 0).padStart(2, "0"));
  const endDt = new Date(Date.UTC(2027, 0, 4, Number(hh), Number(mm) + 5));
  const endH = String(endDt.getUTCHours()).padStart(2, "0");
  const endM = String(endDt.getUTCMinutes()).padStart(2, "0");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PulseTriad//Quiet Desk Reset//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${shift.id}@pulsetriad.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:20270104T${hh}${mm}00`,
    `DTEND:20270104T${endH}${endM}00`,
    "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",
    `SUMMARY:${escapeIcs(`PulseTriad — ${shift.label}`)}`,
    `DESCRIPTION:${escapeIcs(`5-minute structured reset (${protocolName}). Zero screens, shoulders relaxed, steady exhale.`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n") + "\r\n";
}

export function computeArchiveSummary(sessions, todayIso = new Date().toISOString().slice(0, 10)) {
  const list = Array.isArray(sessions) ? sessions : [];
  const totalSec = list.reduce((s, r) => s + (Number(r.durationSec) || 0), 0);
  const feelings = {};
  const protocols = {};
  for (const r of list) {
    const f = r.feeling || "Unrated";
    feelings[f] = (feelings[f] || 0) + 1;
    const p = r.protocolName || "Reset";
    protocols[p] = (protocols[p] || 0) + 1;
  }

  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const dt = new Date(`${todayIso}T12:00:00Z`);
    dt.setUTCDate(dt.getUTCDate() - i);
    const iso = dt.toISOString().slice(0, 10);
    const sec = list.filter((r) => r.date === iso).reduce((s, r) => s + (Number(r.durationSec) || 0), 0);
    const label = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(dt);
    days.push({ date: iso, label, minutes: Number((sec / 60).toFixed(1)), count: list.filter((r) => r.date === iso).length });
  }

  const topProtocol = Object.entries(protocols).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
  return {
    totalSessions: list.length,
    totalMinutes: Number((totalSec / 60).toFixed(1)),
    topProtocol,
    feelings,
    days,
  };
}

function csvSafeCell(value) {
  const s = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function exportSessionsCsv(sessions) {
  const header = ["Date", "Protocol", "Cycles", "Duration (sec)", "Feeling", "Note"];
  const rows = (sessions || []).map((r) => [r.date, r.protocolName, r.cycles, r.durationSec, r.feeling, r.note || ""]);
  return [header, ...rows].map((row) => row.map(csvSafeCell).join(",")).join("\n") + "\n";
}

export function loadState(storage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return createSeedState(new Date().toISOString());
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.schemaVersion === SCHEMA_VERSION &&
      Array.isArray(parsed.shifts) &&
      Array.isArray(parsed.sessions)
    ) {
      return parsed;
    }
    return createSeedState(new Date().toISOString());
  } catch {
    return createSeedState(new Date().toISOString());
  }
}

export function saveState(storage, state) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
