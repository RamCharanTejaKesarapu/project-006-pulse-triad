import assert from "node:assert/strict";
import test from "node:test";
import {
  PROTOCOLS,
  breathsPerMin,
  buildPhaseSequence,
  computeArchiveSummary,
  createSeedState,
  cycleDurationSec,
  exportSessionsCsv,
  generateRecurringIcs,
  loadState,
  nextShiftWindow,
  sampleTimerState,
  saveState,
  totalDurationSec,
} from "../engine.js";

test("protocol cadence math computes accurate cycle durations and breaths/min", () => {
  const box = PROTOCOLS.find((p) => p.id === "box");
  assert.equal(cycleDurationSec(box), 16);
  assert.equal(totalDurationSec(box, 6), 96);
  assert.equal(breathsPerMin(box), 3.8);

  const coherent = PROTOCOLS.find((p) => p.id === "coherent");
  assert.equal(buildPhaseSequence(coherent).length, 2);
  assert.equal(breathsPerMin(coherent), 6);
});

test("sampleTimerState eases smoothly across inhale, hold, exhale, and completion", () => {
  const box = PROTOCOLS.find((p) => p.id === "box");
  const start = sampleTimerState(box, 2, 0);
  assert.equal(start.phase.id, "inhale");
  assert.equal(start.cycle, 1);
  assert.ok(start.radiusScale < 0.5);

  const midInhale = sampleTimerState(box, 2, 2);
  assert.ok(midInhale.radiusScale > 0.65 && midInhale.radiusScale < 0.75);

  const hold = sampleTimerState(box, 2, 5);
  assert.equal(hold.phase.id, "holdIn");
  assert.equal(hold.radiusScale, 0.96);

  const exhaleEnd = sampleTimerState(box, 2, 11.9);
  assert.equal(exhaleEnd.phase.id, "exhale");
  assert.ok(exhaleEnd.radiusScale < 0.5);

  const done = sampleTimerState(box, 2, 32);
  assert.equal(done.done, true);
  assert.equal(done.remainingTotal, 0);
});

test("nextShiftWindow picks nearest upcoming active reset window", () => {
  const shifts = [
    { id: "a", time: "10:30", label: "Morning", enabled: true },
    { id: "b", time: "15:00", label: "Afternoon", enabled: true },
    { id: "c", time: "11:00", label: "Muted", enabled: false },
  ];
  const now = new Date(2026, 11, 31, 9, 45);
  const next = nextShiftWindow(shifts, now);
  assert.equal(next.shift.id, "a");
  assert.equal(next.countdownLabel, "45m");
});

test("recurring weekday ICS generator emits RFC 5545 RRULE", () => {
  const ics = generateRecurringIcs({ id: "sh-1", time: "10:30", label: "Post-Standup, Reset" }, "Box Reset");
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR/);
  assert.match(ics, /Post-Standup\\, Reset/);
  assert.match(ics, /END:VCALENDAR/);
});

test("archive summary produces 7-day cadence and formula-safe CSV", () => {
  const seed = createSeedState("2026-12-31T09:00:00Z");
  const summary = computeArchiveSummary(seed.sessions, "2026-12-31");
  assert.equal(summary.days.length, 7);
  assert.equal(summary.totalSessions, 6);
  assert.ok(summary.totalMinutes > 12);

  const csv = exportSessionsCsv([{ date: "2026-12-31", protocolName: "Box", cycles: 4, durationSec: 64, feeling: "Clear", note: "=SUM(1,2)" }]);
  assert.match(csv, /"'=SUM\(1,2\)"/);
});

test("localStorage state persistence recovers safely from corruption", () => {
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  saveState(storage, createSeedState("2026-12-31T09:00:00Z"));
  assert.equal(loadState(storage).shifts.length, 4);
  storage.setItem("pulsetriad_state_v1", "{corrupt");
  assert.equal(loadState(storage).shifts.length, 4);
});
