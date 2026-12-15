// ARA 716 — Profiler: lê amostras de pilha (collapsed stacks) ou JSON,
// soma tempo próprio (self) e total por função e aponta os gargalos.

export interface Amostra { pilha: string[]; amostras: number; tempoMs: number; memKb: number }
export interface Funcao {
  nome: string; selfMs: number; totalMs: number; selfPct: number; totalPct: number;
  amostras: number; memKb: number; veredito: string;
}
export interface Relatorio {
  totalMs: number; totalAmostras: number; totalMemKb: number;
  funcoes: Funcao[]; gargalos: Funcao[]; profundidadeMax: number;
}

// Formato texto: uma pilha por linha — "main;servir;consultarBanco 120 340.5 8192"
// (amostras tempo_ms mem_kb; os dois últimos são opcionais).
export function parseTexto(texto: string): Amostra[] {
  const saida: Amostra[] = [];
  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta.trim();
    if (!linha || linha.startsWith("#")) continue;
    const m = linha.match(/^(\S.*?)\s+(\d+(?:\.\d+)?)(?:\s+(\d+(?:\.\d+)?))?(?:\s+(\d+(?:\.\d+)?))?$/);
    if (!m) continue;
    const pilha = m[1].split(";").map((s) => s.trim()).filter(Boolean);
    if (!pilha.length) continue;
    const amostras = Number(m[2]);
    saida.push({ pilha, amostras, tempoMs: m[3] !== undefined ? Number(m[3]) : amostras, memKb: m[4] !== undefined ? Number(m[4]) : 0 });
  }
  return saida;
}

// Formato JSON: [{"pilha":["main","f"],"amostras":10,"tempoMs":25,"memKb":512}, ...]
export function parseEntrada(texto: string): Amostra[] {
  const t = texto.trim();
  if (t.startsWith("[")) {
    const dados = JSON.parse(t) as Array<Record<string, unknown>>;
    return dados.map((d) => ({
      pilha: (d.pilha as string[]).map(String),
      amostras: Number(d.amostras ?? 1),
      tempoMs: Number(d.tempoMs ?? d.amostras ?? 1),
      memKb: Number(d.memKb ?? 0),
    })).filter((a) => a.pilha.length > 0);
  }
  return parseTexto(texto);
}

function veredito(selfPct: number, memPct: number): string {
  if (selfPct >= 25) return "gargalo crítico de CPU — otimize ou cacheie aqui primeiro";
  if (selfPct >= 10) return "gargalo relevante de CPU";
  if (memPct >= 25) return "grande alocadora de memória — revise retenção/cópias";
  if (selfPct >= 3) return "custo perceptível, monitore";
  return "custo baixo";
}

export function analisar(amostras: Amostra[]): Relatorio {
  const totalMs = amostras.reduce((s, a) => s + a.tempoMs, 0);
  const totalAmostras = amostras.reduce((s, a) => s + a.amostras, 0);
  const totalMemKb = amostras.reduce((s, a) => s + a.memKb, 0);
  const mapa = new Map<string, { selfMs: number; totalMs: number; amostras: number; memKb: number }>();
  const garante = (nome: string) => {
    let f = mapa.get(nome);
    if (!f) { f = { selfMs: 0, totalMs: 0, amostras: 0, memKb: 0 }; mapa.set(nome, f); }
    return f;
  };
  let profundidadeMax = 0;
  for (const a of amostras) {
    profundidadeMax = Math.max(profundidadeMax, a.pilha.length);
    const folha = garante(a.pilha[a.pilha.length - 1]);
    folha.selfMs += a.tempoMs; folha.amostras += a.amostras; folha.memKb += a.memKb;
    for (const nome of new Set(a.pilha)) garante(nome).totalMs += a.tempoMs; // recursão conta 1×
  }
  const funcoes: Funcao[] = [...mapa.entries()].map(([nome, f]) => {
    const selfPct = totalMs ? (f.selfMs * 100) / totalMs : 0;
    const memPct = totalMemKb ? (f.memKb * 100) / totalMemKb : 0;
    return {
      nome, selfMs: arred(f.selfMs), totalMs: arred(f.totalMs),
      selfPct: arred(selfPct), totalPct: arred(totalMs ? (f.totalMs * 100) / totalMs : 0),
      amostras: f.amostras, memKb: f.memKb, veredito: veredito(selfPct, memPct),
    };
  }).sort((a, b) => b.selfMs - a.selfMs || a.nome.localeCompare(b.nome));
  return {
    totalMs: arred(totalMs), totalAmostras, totalMemKb,
    funcoes, gargalos: funcoes.filter((f) => f.selfPct >= 10), profundidadeMax,
  };
}

const arred = (n: number) => Math.round(n * 10) / 10;

export function relatorioTexto(r: Relatorio): string {
  const linhas = [
    `🫀 ARA 716 Profiler — ${r.totalMs} ms em ${r.totalAmostras} amostras, ${r.totalMemKb} KB alocados, pilha máx. ${r.profundidadeMax}`,
    "função                      self ms   self %  total %   amostras",
  ];
  for (const f of r.funcoes) {
    linhas.push(`${f.nome.padEnd(26)} ${String(f.selfMs).padStart(7)} ${String(f.selfPct).padStart(7)} ${String(f.totalPct).padStart(8)} ${String(f.amostras).padStart(10)}  ${f.veredito}`);
  }
  if (r.gargalos.length) linhas.push(`Gargalos (self ≥10%): ${r.gargalos.map((g) => `${g.nome} (${g.selfPct}%)`).join(", ")}`);
  return linhas.join("\n") + "\n";
}
