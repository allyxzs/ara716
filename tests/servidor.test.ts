import assert from "node:assert/strict";
import test from "node:test";
import { criarServidor } from "../src/servidor.ts";

test("health, demo, UI e analisar via API", async () => {
  const srv = criarServidor();
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const porta = (srv.address() as { port: number }).port;
  try {
    const health = await (await fetch(`http://127.0.0.1:${porta}/api/health`)).json() as any;
    assert.equal(health.ok, true);
    assert.equal(health.porta, 7160);
    const demo = await (await fetch(`http://127.0.0.1:${porta}/api/demo`)).json() as any;
    assert.equal(demo.funcoes[0].nome, "consultarBanco");
    const ui = await (await fetch(`http://127.0.0.1:${porta}/`)).text();
    assert.match(ui, /ARA 716/);
    const r = await (await fetch(`http://127.0.0.1:${porta}/api/analisar`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto: "main;f 10 100\nmain;g 10 300" }),
    })).json() as any;
    assert.equal(r.funcoes[0].nome, "g");
    assert.equal(r.funcoes[0].selfPct, 75);
  } finally {
    srv.close();
  }
});
