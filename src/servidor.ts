import { createServer, type Server } from "node:http";
import { demo } from "./demo.ts";
import { pagina } from "./pagina.ts";
import { analisar, parseEntrada } from "./profiler.ts";

export function criarServidor(): Server {
  return createServer((req, res) => {
    const json = (v: unknown) => {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(v));
    };
    if (req.url === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(pagina());
    } else if (req.url === "/api/health") {
      json({ ok: true, agente: "ara716", porta: 7160 });
    } else if (req.url === "/api/demo") {
      json(demo());
    } else if (req.url === "/api/analisar" && req.method === "POST") {
      let corpo = "";
      req.on("data", (c) => { corpo += c; if (corpo.length > 2_000_000) req.destroy(); });
      req.on("end", () => {
        try {
          let texto = corpo;
          try { const j = JSON.parse(corpo); if (typeof j.texto === "string") texto = j.texto; } catch { /* texto puro */ }
          json(analisar(parseEntrada(texto)));
        } catch (e) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ erro: String(e) }));
        }
      });
    } else {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("não encontrado");
    }
  });
}
