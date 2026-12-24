#!/usr/bin/env node
// Gera um vídeo vertical 1080x1920 a partir de um JSON de cenas.
// Uso: node render_motion.js cenas.json saida.mp4
// Precisa de: Node, Playwright (com Chromium) e ffmpeg.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, execSync } = require('child_process');

const [, , entrada, saida = 'saida.mp4'] = process.argv;
const parar = (msg) => { console.error(msg); process.exit(2); };
if (!entrada) parar('Uso: node render_motion.js cenas.json saida.mp4');

let dados;
try { dados = JSON.parse(fs.readFileSync(entrada, 'utf8')); } catch (e) { parar(`Não consegui ler ${entrada}: ${e.message}`); }
const TIPOS = ['frase', 'chat', 'lista', 'contraste', 'final'];
const cenas = dados.cenas || [];
if (!cenas.length) parar('O JSON precisa de "cenas".');
cenas.forEach((c, i) => {
  if (!TIPOS.includes(c.tipo)) parar(`Cena ${i + 1}: tipo "${c.tipo}" não existe. Use: ${TIPOS.join(', ')}.`);
  if (!(c.dur > 0)) parar(`Cena ${i + 1}: falta "dur" em segundos.`);
  const tela = [c.titulo, c.antes, c.depois, ...(c.itens || []).map((x) => x.texto || x)].filter(Boolean).join(' ');
  const n = tela.split(/\s+/).filter(Boolean).length;
  const voz = (c.narracao || '').split(/\s+/).filter(Boolean).length;
  const minimo = Math.max(1 + 0.3 * n, voz / 2.5);
  if (c.dur + 0.05 < minimo) console.warn(`Aviso, cena ${i + 1}: ${c.dur}s é pouco. Leitura e narração pedem cerca de ${minimo.toFixed(1)}s.`);
});

let chromium;
try { ({ chromium } = require('playwright')); } catch { parar('Falta o Playwright: npm i playwright && npx playwright install chromium'); }
try { execSync('ffmpeg -version', { stdio: 'ignore' }); } catch { parar('Falta o ffmpeg no computador.'); }

const marca = { fundo: '#101418', texto: '#F5F2EA', destaque: '#FFC247', apoio: '#1E252C', fonte: 'Inter', ...(dados.marca || {}) };
const fps = dados.fps || 30;
const total = cenas.reduce((s, c) => s + c.dur, 0);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const limpa = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const palavras = (txt, destaque = '') => {
  const alvo = String(destaque).split(/\s+/).map(limpa).filter(Boolean);
  return esc(txt).split(/\s+/).map((p) => `<span class="p${alvo.includes(limpa(p)) ? ' d' : ''}" data-a>${p}</span>`).join(' ');
};

const corpo = {
  frase: (c) => `<h1>${palavras(c.titulo, c.destaque)}</h1>`,
  chat: (c) => `<h2 data-a>${esc(c.titulo)}</h2><div class="chat">${(c.itens || []).map((m) => `<div class="b ${m.de === 'empresa' ? 'eu' : ''}" data-a>${esc(m.texto)}</div>`).join('')}</div>`,
  lista: (c) => `<h2 data-a>${esc(c.titulo)}</h2><ol>${(c.itens || []).map((t, i) => `<li data-a><b>${i + 1}</b><span>${esc(t)}</span></li>`).join('')}</ol>`,
  contraste: (c) => `<div class="cx antes" data-a><p><span data-risco>${esc(c.antes)}</span></p></div><div class="cx depois" data-a data-tarde><p>${esc(c.depois)}</p></div>`,
  final: (c) => `<h1 class="m">${palavras(c.titulo, c.destaque)}</h1>${c.botao ? `<div class="bt" data-a>${esc(c.botao)}</div>` : ''}${c.rodape ? `<p class="rd" data-a>${esc(c.rodape)}</p>` : ''}`,
};

const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;background:${marca.fundo};color:${marca.texto};font-family:"${marca.fonte}",Inter,"Helvetica Neue",Arial,sans-serif}
.c{position:absolute;inset:0;padding:290px 90px 680px;display:flex;flex-direction:column;justify-content:center;gap:52px;visibility:hidden}
h1{font-size:140px;line-height:1.06;font-weight:800;letter-spacing:-.025em;text-wrap:balance}
h1.m{font-size:108px} h2{font-size:78px;line-height:1.12;font-weight:700;letter-spacing:-.015em;text-wrap:balance}
.p{display:inline-block}.d{color:${marca.destaque}}
.chat{display:flex;flex-direction:column;gap:28px}
.b{align-self:flex-start;max-width:86%;background:${marca.apoio};padding:32px 40px;border-radius:36px 36px 36px 8px;font-size:52px;line-height:1.25}
.b.eu{align-self:flex-end;background:${marca.destaque};color:${marca.fundo};border-radius:36px 36px 8px 36px;font-weight:600}
ol{list-style:none;padding:0;display:flex;flex-direction:column;gap:34px}
li{display:flex;gap:34px;align-items:center;font-size:58px;line-height:1.2;font-weight:600}
li b{flex:none;width:92px;height:92px;border-radius:50%;background:${marca.destaque};color:${marca.fundo};display:grid;place-items:center;font-size:50px}
.cx{position:relative;padding:54px;border-radius:32px;font-size:68px;line-height:1.16;font-weight:700}
.antes{background:${marca.apoio};opacity:.75}.antes span{background:linear-gradient(${marca.destaque},${marca.destaque}) 0 56%/0 9px no-repeat}
.depois{background:${marca.destaque};color:${marca.fundo}}
.bt{align-self:flex-start;background:${marca.destaque};color:${marca.fundo};font-size:54px;font-weight:700;padding:36px 56px;border-radius:24px}
.rd{font-size:40px;opacity:.7}
#pg{position:absolute;left:90px;bottom:640px;height:8px;width:900px;border-radius:4px;background:${marca.apoio}}#pg i{display:block;height:100%;width:100%;border-radius:4px;background:${marca.destaque};transform-origin:left}
</style><body>${cenas.map((c) => `<section class="c">${corpo[c.tipo](c)}</section>`).join('')}<div id="pg"><i></i></div>
<script>
const D=${JSON.stringify(cenas.map((c) => c.dur))},T=${total},S=[...document.querySelectorAll('.c')],B=document.querySelector('#pg i');
const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),4);
window.ir=t=>{let i=0,a=0;while(i<D.length-1&&t>=a+D[i]){a+=D[i];i++}
 S.forEach((s,k)=>s.style.visibility=k===i?'visible':'hidden');
 const l=t-a,s=S[i],E=[...s.querySelectorAll('[data-a]')],palavra=s.querySelectorAll('.p').length;
 const passo=palavra?Math.min(.09,1.1/E.length):Math.min(.75,D[i]*.55/Math.max(1,E.length));
 E.forEach((e,k)=>{const at='tarde'in e.dataset?D[i]*.42:k*passo,v=(i===0&&palavra)?ease((l+.12-at)/.4):ease((l-at)/.45);
  e.style.opacity=e.classList.contains('antes')?v*.75:v;e.style.transform='translateY('+(1-v)*46+'px)'});
 const r=s.querySelector('[data-risco]');if(r)r.style.backgroundSize=ease((l-D[i]*.3)/.6)*100+'% 9px';
 const f=ease((D[i]-l)/.22);if(i<D.length-1)s.style.opacity=f;
 B.style.transform='scaleX('+t/T+')'};
</script></body></html>`;

const tempo = (s) => { const ms = Math.round(s * 1000); const d = (n, k = 2) => String(n).padStart(k, '0'); return `${d(Math.floor(ms / 3600000))}:${d(Math.floor(ms / 60000) % 60)}:${d(Math.floor(ms / 1000) % 60)},${d(ms % 1000, 3)}`; };
function srt() {
  let t = 0; let n = 0; const out = [];
  for (const c of cenas) {
    const ps = (c.narracao || '').split(/\s+/).filter(Boolean);
    const blocos = []; for (let i = 0; i < ps.length; i += 7) blocos.push(ps.slice(i, i + 7).join(' '));
    blocos.forEach((b, i) => out.push(`${++n}\n${tempo(t + (c.dur * i) / blocos.length)} --> ${tempo(t + (c.dur * (i + 1)) / blocos.length)}\n${b}\n`));
    t += c.dur;
  }
  return out.join('\n');
}

(async () => {
  const base = path.dirname(path.resolve(entrada));
  const audios = ['narracao', 'trilha'].filter((k) => dados[k]).map((k) => {
    const p = path.resolve(base, dados[k]); if (!fs.existsSync(p)) parar(`Áudio não encontrado: ${p}`); return { k, p };
  });
  const nav = await chromium.launch();
  // Várias páginas desenham quadros ao mesmo tempo; a gravação segue em ordem.
  const lote = Math.max(1, Math.min(4, os.cpus().length));
  const pags = await Promise.all(Array.from({ length: lote }, async () => {
    const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.setContent(html); await p.evaluate(() => document.fonts.ready); return p;
  }));
  const pag = pags[0];
  const estouro = await pag.evaluate(() => [...document.querySelectorAll('.c')].map((s, i) => (s.scrollHeight > 1920 || [...s.children].some((e) => { const r = e.getBoundingClientRect(); return r.top < 230 || r.bottom > 1290 || r.right > 1010; }) ? i + 1 : 0)).filter(Boolean));
  if (estouro.length) console.warn(`Aviso: texto grande demais na(s) cena(s) ${estouro.join(', ')}. Encurte.`);

  const args = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-'];
  audios.forEach((a) => args.push('-i', a.p));
  if (audios.length === 2) args.push('-filter_complex', '[2:a]volume=0.18[t];[1:a][t]amix=inputs=2:duration=longest:normalize=0[a]', '-map', '0:v', '-map', '[a]');
  args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-t', String(total), '-movflags', '+faststart', saida);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, erro) => { ff.on('close', (c) => (c ? erro(new Error(`ffmpeg saiu com ${c}`)) : ok())); ff.on('error', erro); });
  ff.stdin.on('error', () => {});
  const quadros = Math.round(total * fps);
  for (let q = 0; q < quadros; q += lote) {
    const imgs = await Promise.all(pags.slice(0, quadros - q).map(async (p, k) => {
      await p.evaluate((t) => window.ir(t), (q + k) / fps);
      return p.screenshot({ type: 'jpeg', quality: 92 });
    }));
    for (const img of imgs) if (!ff.stdin.write(img)) await Promise.race([new Promise((r) => ff.stdin.once('drain', r)), fim]);
  }
  ff.stdin.end(); await fim; await nav.close();
  const leg = saida.replace(/\.\w+$/, '') + '.srt';
  fs.writeFileSync(leg, srt());
  console.log(`Pronto: ${saida} (${total.toFixed(1)}s, 1080x1920) e ${leg}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
