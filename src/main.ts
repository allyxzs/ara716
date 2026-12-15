import { readFileSync, writeFileSync } from "node:fs";
import { demo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { analisar, parseEntrada, relatorioTexto } from "./profiler.ts";
import { criarServidor } from "./servidor.ts";

const args = process.argv.slice(2);
const cmd = args[0] ?? "--help";

if (cmd === "--version" || cmd === "-v") {
  console.log("ara716 1.0.0");
} else if (cmd === "--help" || cmd === "-h" || cmd === "help") {
  console.log(`ARA 716 — Profiler (eletrocardiograma de papel milimetrado)
Uso:
  ara716 demo                  demonstração determinística offline
  ara716 analisar [arquivo]    perfil em collapsed stacks ou JSON (arquivo ou stdin)
  ara716 grafico [arquivo]     SVG-ECG da demo
  ara716 serve                 UI em http://127.0.0.1:7160
  ara716 --version | --help`);
} else if (cmd === "demo") {
  process.stdout.write(relatorioTexto(demo()));
} else if (cmd === "grafico") {
  const svg = graficoSvg(demo());
  if (args[1]) { writeFileSync(args[1], svg); console.log("gráfico gravado em", args[1]); }
  else process.stdout.write(svg);
} else if (cmd === "analisar") {
  const texto = args[1] && args[1] !== "-" ? readFileSync(args[1], "utf8") : readFileSync(0, "utf8");
  const r = analisar(parseEntrada(texto));
  if (args.includes("--json")) console.log(JSON.stringify(r, null, 2));
  else process.stdout.write(relatorioTexto(r));
} else if (cmd === "serve") {
  criarServidor().listen(7160, "127.0.0.1", () =>
    console.log("🫀 ARA 716 em http://127.0.0.1:7160 (Ctrl+C para sair)"));
} else {
  console.error("comando desconhecido:", cmd);
  process.exit(2);
}
