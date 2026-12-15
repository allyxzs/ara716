import assert from "node:assert/strict";
import test from "node:test";
import { demo } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";
import { analisar, parseEntrada, parseTexto } from "../src/profiler.ts";

test("parse de collapsed stacks com ms e memória", () => {
  const a = parseTexto("# comentário\nmain;f;g 10 25.5 512\nmain;f 5\nlinha inválida");
  assert.equal(a.length, 2);
  assert.deepEqual(a[0].pilha, ["main", "f", "g"]);
  assert.equal(a[0].tempoMs, 25.5);
  assert.equal(a[1].tempoMs, 5); // sem ms, usa amostras
});

test("parse JSON", () => {
  const a = parseEntrada('[{"pilha":["main","f"],"amostras":4,"tempoMs":40,"memKb":128}]');
  assert.equal(a[0].tempoMs, 40);
  assert.equal(a[0].memKb, 128);
});

test("demo: totais e gargalo principal", () => {
  const r = demo();
  assert.equal(r.totalMs, 2000);
  assert.equal(r.totalAmostras, 1000);
  assert.equal(r.totalMemKb, 132096);
  assert.equal(r.profundidadeMax, 5);
  assert.equal(r.funcoes[0].nome, "consultarBanco");
  assert.equal(r.funcoes[0].selfPct, 42);
  assert.equal(r.gargalos.length, 4);
});

test("total inclui chamadores; recursão conta uma vez", () => {
  const r = analisar(parseTexto("main;f;f 10 100\nmain;g 10 100"));
  const f = r.funcoes.find((x) => x.nome === "f")!;
  assert.equal(f.selfMs, 100);
  assert.equal(f.totalMs, 100);
  assert.equal(r.funcoes.find((x) => x.nome === "main")!.totalPct, 100);
});

test("veredito de memória para grande alocadora", () => {
  const r = analisar(parseTexto("main;cacheGrande 1 1 100000\nmain;outra 99 99 10"));
  assert.match(r.funcoes.find((f) => f.nome === "cacheGrande")!.veredito, /memória/);
});

test("gráfico determinístico com pico de 42%", () => {
  const a = graficoSvg(demo());
  assert.equal(a, graficoSvg(demo()));
  assert.match(a, /42%/);
  assert.match(a, /consultarBanco/);
});

test("perfil vazio não quebra", () => {
  const r = analisar([]);
  assert.equal(r.totalMs, 0);
  assert.equal(r.funcoes.length, 0);
});
