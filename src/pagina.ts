export function pagina(): string {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 716 · Profiler</title><style>
*{box-sizing:border-box}body{margin:0;background:#e8d5d5;color:#5b2333;font-family:"Courier New",monospace}
.folha{max-width:1040px;margin:22px auto;padding:26px 30px 40px;background:
 repeating-linear-gradient(0deg,#f6dede 0 1px,transparent 1px 20px),
 repeating-linear-gradient(90deg,#f6dede 0 1px,transparent 1px 20px),#fff8f8;
 box-shadow:0 14px 34px #5b233355;border-top:10px solid #c0392b}
h1{margin:0;font-size:28px;color:#8c1d18}.sub{font-family:Georgia,serif;font-style:italic}
canvas{width:100%;height:250px;display:block;background:transparent}
table{width:100%;border-collapse:collapse;background:#ffffffb8}th,td{border:1px solid #e3b7b7;padding:7px 9px;text-align:right}
th:first-child,td:first-child{text-align:left}tr.gargalo td{background:#fbe3e0;font-weight:bold}
textarea{width:100%;min-height:110px;font-family:monospace;padding:10px;border:2px solid #c0392b;background:#fff}
button{background:#c0392b;color:#fff;border:0;padding:11px 22px;border-radius:4px;cursor:pointer;font-size:15px;margin:10px 8px 0 0}
button.sec{background:#5b2333}.resumo{font-size:17px;margin:10px 0}
</style></head><body><div class="folha">
<h1>🫀 ARA 716 · Profiler</h1>
<p class="sub">Eletrocardiograma do programa: cada pico é uma função e sua fatia de CPU (self %). Cole amostras de pilha — <code>main;servir;consultarBanco 420 840 12288</code> (amostras, ms, KB) — ou ouça a demo. Tudo local.</p>
<canvas id="ecg" width="980" height="250"></canvas>
<p class="resumo" id="resumo">sintonizando…</p>
<table><thead><tr><th>função</th><th>self ms</th><th>self %</th><th>total %</th><th>amostras</th><th>mem KB</th><th>veredito</th></tr></thead><tbody id="corpo"></tbody></table>
<h2>Novo exame</h2><textarea id="entrada" placeholder="main;servir;consultarBanco 420 840 12288"></textarea>
<button onclick="examinar()">Examinar</button><button class="sec" onclick="demo()">Exame da demo</button>
<p>Local e privado · 127.0.0.1:7160 · API: GET /api/demo · POST /api/analisar {"texto":"…"}</p>
</div><script>
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function desenhar(r){
 const cv=document.getElementById('ecg'),ctx=cv.getContext('2d');ctx.clearRect(0,0,980,250);
 const folhas=r.funcoes.filter(f=>f.selfMs>0).slice(0,8),base=185,passo=900/Math.max(1,folhas.length);
 ctx.strokeStyle='#c0392b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(30,base);
 folhas.forEach((f,i)=>{const cx=30+passo*(i+.5),pico=Math.min(150,f.selfPct*3.4);
  ctx.lineTo(cx-30,base);ctx.lineTo(cx-12,base-pico*.35);ctx.lineTo(cx,base-pico);ctx.lineTo(cx+14,base+24);ctx.lineTo(cx+30,base);
  ctx.fillStyle='#8c1d18';ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillText(f.selfPct+'%',cx,base-pico-10);
  ctx.font='12px monospace';ctx.fillText(f.nome,cx,base+48);});
 ctx.lineTo(950,base);ctx.stroke();
 document.getElementById('resumo').textContent=r.totalMs+' ms · '+r.totalAmostras+' amostras · '+r.totalMemKb+' KB · gargalos: '+(r.gargalos.map(g=>g.nome+' ('+g.selfPct+'%)').join(', ')||'nenhum');
 document.getElementById('corpo').innerHTML=r.funcoes.map(f=>'<tr class="'+(f.selfPct>=10?'gargalo':'')+'"><td>'+esc(f.nome)+'</td><td>'+f.selfMs+'</td><td>'+f.selfPct+'</td><td>'+f.totalPct+'</td><td>'+f.amostras+'</td><td>'+f.memKb+'</td><td style="text-align:left">'+esc(f.veredito)+'</td></tr>').join('');
}
async function demo(){desenhar(await (await fetch('/api/demo')).json());}
async function examinar(){const t=document.getElementById('entrada').value.trim();if(!t)return demo();
 desenhar(await (await fetch('/api/analisar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({texto:t})})).json());}
demo();
</script></body></html>`;
}
