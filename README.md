![demonstração](assets/demo.gif)

# 🫀 ARA 716 — Profiler

<img src="assets/logo.svg" width="96" alt="logo do ARA 716">

> O eletrocardiograma do seu programa: cada pico é um gargalo.

Ferramenta **local e privada** da família ARA (Engenharia & Qualidade): roda na sua máquina, só com a biblioteca padrão de TypeScript, sem nuvem, sem CDN e sem mandar dado nenhum para fora.

## O que faz

Lê perfis amostrados em **collapsed stacks** (`main;servir;consultarBanco 420 840 12288` = amostras, ms, KB) ou JSON, soma tempo **próprio (self)** e **total** por função (recursão conta uma vez), calcula percentuais de CPU e memória e emite um veredito por função — gargalo crítico, grande alocadora, custo baixo.

## Demonstração (valores conferidos)

```
🫀 ARA 716 Profiler — 2000 ms em 1000 amostras, 132096 KB alocados, pilha máx. 5
consultarBanco        840 ms self · 42%   ← gargalo crítico
redimensionarImagem   350 ms self · 17.5%
renderizarTemplate    270 ms self · 13.5%
verificarHash         270 ms self · 13.5%
Gargalos (self ≥10%): consultarBanco, redimensionarImagem, renderizarTemplate, verificarHash
```

![print da interface](assets/print.png)

![gráfico gerado pelo próprio agente](assets/grafico.svg)

## Como rodar

```sh
./bin/ara716 demo                    # demonstração determinística offline
./bin/ara716 analisar exemplo/perfil.txt
./bin/ara716 analisar perfil.json --json
./bin/ara716 grafico assets/grafico.svg
./bin/ara716 serve                   # http://127.0.0.1:7160
```

## Interface web

`./bin/ara716 serve` abre em `http://127.0.0.1:7160` (só localhost) — uma **folha de eletrocardiograma em papel milimetrado** rosa: o traço vermelho desenha um pico por função (altura = self %), com a tabela do exame logo abaixo e o botão *Examinar*.

## API JSON

`GET /api/health` · `GET /api/demo` · `POST /api/analisar` com `{"texto": "<perfil>"}`

## Testes

```sh
make test   # 8 testes (`node --test tests/*.test.ts`): parse texto/JSON, totais da demo, self×total com recursão, veredito de memória, gráfico determinístico e servidor.
make check  # testes + demo + gráfico byte a byte
```

## Privacidade

Tudo acontece localmente: nenhum arquivo, log ou consulta sai da máquina, e o servidor escuta apenas em `127.0.0.1:7160`.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
