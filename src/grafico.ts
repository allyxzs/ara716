import type { Relatorio } from "./profiler.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ECG em papel milimetrado: grade rosa, traço com picos por função (self %).
export function graficoSvg(r: Relatorio): string {
  const folhas = r.funcoes.filter((f) => f.selfMs > 0).slice(0, 8);
  const W = 820, H = 360, base = 270;
  let grade = "";
  for (let x = 0; x <= W; x += 20) grade += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#f3c6c6" stroke-width="${x % 100 === 0 ? 1.4 : 0.6}"/>`;
  for (let y = 0; y <= H; y += 20) grade += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#f3c6c6" stroke-width="${y % 100 === 0 ? 1.4 : 0.6}"/>`;
  const passo = folhas.length ? 740 / folhas.length : 740;
  let traco = `M40 ${base}`;
  let rotulos = "";
  folhas.forEach((f, i) => {
    const cx = 40 + passo * (i + 0.5);
    const pico = Math.min(190, f.selfPct * 4.2);
    traco += ` L${(cx - 26).toFixed(1)} ${base} L${(cx - 10).toFixed(1)} ${base - pico * 0.35} L${cx.toFixed(1)} ${(base - pico).toFixed(1)} L${(cx + 12).toFixed(1)} ${base + 26} L${(cx + 26).toFixed(1)} ${base}`;
    rotulos += `<text x="${cx.toFixed(1)}" y="${(base - pico - 12).toFixed(1)}" text-anchor="middle" font-family="monospace" font-size="14" fill="#8c1d18">${f.selfPct}%</text>`;
    rotulos += `<text x="${cx.toFixed(1)}" y="${base + 52}" text-anchor="middle" font-family="monospace" font-size="12" fill="#5b2333">${esc(f.nome)}</text>`;
  });
  traco += ` L780 ${base}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#fff5f5"/>
${grade}
<text x="28" y="38" font-family="monospace" font-size="20" fill="#8c1d18">ARA 716 · Profiler — self % por função (${r.totalMs} ms)</text>
<path d="${traco}" fill="none" stroke="#c0392b" stroke-width="3" stroke-linejoin="round"/>
${rotulos}
</svg>
`;
}
