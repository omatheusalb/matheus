#!/usr/bin/env node
// Gera as lâminas de um carrossel em PNG 1080x1350.
// Uso: node render_carrossel.js carrossel.json pasta-de-saida
const fs = require('fs');
const path = require('path');

const [, , entrada, saida = 'carrossel'] = process.argv;
const parar = (m) => { console.error(m); process.exit(2); };
if (!entrada) parar('Uso: node render_carrossel.js carrossel.json pasta-de-saida');
let d; try { d = JSON.parse(fs.readFileSync(entrada, 'utf8')); } catch (e) { parar(`Não consegui ler ${entrada}: ${e.message}`); }
const laminas = d.laminas || [];
if (laminas.length < 2 || laminas.length > 20) parar('Use de 2 a 20 lâminas.');
let chromium; try { ({ chromium } = require('playwright')); } catch { parar('Falta o Playwright: npm i playwright && npx playwright install chromium'); }

const m = { fundo: '#F5F2EA', texto: '#14181C', destaque: '#0B6B5C', apoio: '#E4DFD2', fonte: 'Inter', assinatura: '', ...(d.marca || {}) };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = laminas.length;
const pagina = (l, i) => `<section class="${l.capa ? 'capa' : ''} ${l.final ? 'final' : ''}"><main><h1>${esc(l.titulo)}</h1>${l.texto ? `<p>${esc(l.texto)}</p>` : ''}${l.lista ? `<ul>${l.lista.map((t) => `<li><i></i><span>${esc(t)}</span></li>`).join('')}</ul>` : ''}</main><footer><span>${esc(m.assinatura)}</span><div class="t">${laminas.map((_, k) => `<b class="${k <= i ? 'on' : ''}"></b>`).join('')}</div></footer></section>`;
const css = `*{box-sizing:border-box;margin:0}body{width:1080px;font-family:"${m.fonte}",Inter,"Helvetica Neue",Arial,sans-serif;color:${m.texto}}
section{width:1080px;height:1350px;background:${m.fundo};padding:110px 96px 84px;display:flex;flex-direction:column;overflow:hidden}
main{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:48px}
h1{font-size:88px;line-height:1.06;letter-spacing:-.025em;font-weight:800;text-wrap:balance}p{font-size:50px;line-height:1.36;max-width:22em;text-wrap:pretty}
.capa,.final{background:${m.destaque};color:${m.fundo}}.capa h1{font-size:132px;line-height:1}
ul{list-style:none;padding:0;display:flex;flex-direction:column;gap:30px}li{display:flex;gap:30px;align-items:flex-start;font-size:50px;line-height:1.3}li i{flex:none;width:44px;height:44px;margin-top:10px;border:6px solid ${m.destaque};border-radius:10px}
.capa li i,.final li i{border-color:currentColor}
footer{display:flex;justify-content:space-between;align-items:center;font-size:34px;font-weight:600}.t{display:flex;gap:10px}.t b{width:34px;height:8px;border-radius:4px;background:currentColor;opacity:.22}.t b.on{opacity:1}`;

(async () => {
  fs.mkdirSync(saida, { recursive: true });
  const nav = await chromium.launch();
  const p = await nav.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>${css}</style><body>${laminas.map(pagina).join('')}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  const secoes = await p.$$('section'); let ruim = 0;
  for (let i = 0; i < n; i++) {
    const estoura = await secoes[i].evaluate((s) => { const a = s.querySelector('main'); return a.scrollHeight > a.clientHeight + 2 || a.scrollWidth > a.clientWidth + 2; });
    const palavras = [laminas[i].titulo, laminas[i].texto, ...(laminas[i].lista || [])].filter(Boolean).join(' ').split(/\s+/).length;
    if (estoura) { ruim++; console.warn(`Lâmina ${i + 1}: texto não cabe. Encurte.`); }
    if (palavras > 30) console.warn(`Lâmina ${i + 1}: ${palavras} palavras. O alvo é até 30.`);
    await secoes[i].screenshot({ path: path.join(saida, `lamina-${String(i + 1).padStart(2, '0')}.png`) });
  }
  await nav.close();
  console.log(`Pronto: ${n} lâminas em ${saida}`);
  process.exit(ruim ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(1); });
