/**
 * PulseTriad — Minimalist Single-Stroke Editorial Anatomy SVG Illustrations
 * Crisp at any DPI, zero external image requests.
 */
export function renderPostureIcon(iconId, size = 44) {
  const map = {
    crown: `
      <circle cx="24" cy="14" r="6"/>
      <line x1="24" y1="20" x2="24" y2="36"/>
      <path d="M14 27h20"/>
      <path d="M18 6l6-3 6 3" stroke="#B83825"/>
      <line x1="12" y1="40" x2="36" y2="40" stroke-dasharray="2 3"/>`,
    shoulders: `
      <circle cx="24" cy="12" r="5"/>
      <path d="M10 28c0-6 6-9 14-9s14 3 14 9"/>
      <path d="M13 33l3 4M35 33l-3 4" stroke="#1B5650"/>
      <line x1="24" y1="19" x2="24" y2="39"/>`,
    jaw: `
      <circle cx="24" cy="20" r="11"/>
      <path d="M19 25c2 2.5 8 2.5 10 0" stroke="#B83825"/>
      <line x1="18" y1="17" x2="20" y2="17"/>
      <line x1="28" y1="17" x2="30" y2="17"/>
      <path d="M16 36h16" stroke-dasharray="2 3"/>`,
    thoracic: `
      <ellipse cx="24" cy="24" rx="11" ry="14"/>
      <path d="M13 20h22M13 26h22M24 10v28"/>
      <path d="M6 24h4M38 24h4" stroke="#1B5650"/>`,
    wrists: `
      <path d="M14 38V24l4-10"/>
      <path d="M18 14v9M22 12v11M26 13v10M30 16v9"/>
      <path d="M14 28h18c0 5-4 10-10 10h-8" />
      <path d="M8 22h3M36 22h3" stroke="#1B5650"/>`,
    eyes: `
      <path d="M5 24s7-10 19-10 19 10 19 10-7 10-19 10S5 24 5 24z"/>
      <circle cx="24" cy="24" r="5" stroke="#B83825"/>
      <circle cx="24" cy="24" r="1.5" fill="#111210"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${map[iconId] || map.crown}</svg>`;
}

export function renderChronometerTicks() {
  const lines = [];
  for (let i = 0; i < 60; i += 1) {
    const angle = (i / 60) * 360 - 90;
    const rad = (angle * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? 136 : 140;
    const r2 = 148;
    const x1 = (160 + Math.cos(rad) * r1).toFixed(2);
    const y1 = (160 + Math.sin(rad) * r1).toFixed(2);
    const x2 = (160 + Math.cos(rad) * r2).toFixed(2);
    const y2 = (160 + Math.sin(rad) * r2).toFixed(2);
    lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major ? "#111210" : "#B8B4A9"}" stroke-width="${major ? "1.6" : "0.9"}"/>`);
  }
  return lines.join("");
}
