#!/usr/bin/env node
// Transforma um HTML animado com motor.js em vídeo.
// node render_motion.js video.html saida.mp4 [--rascunho | --fino] [--voz v.mp3] [--trilha t.mp3] [--sem-som]
// node render_motion.js video.html folha.png --folha   (só a folha de quadros, para conferir rápido)
// Precisa de: Node, Playwright (com Chromium) e ffmpeg.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { spawn, spawnSync, execSync } = require('child_process');

const parar = (m) => { console.error(m); process.exit(2); };
const cru = process.argv.slice(2); const soltos = []; const op = {};
for (let i = 0; i < cru.length; i++) {
  if (['--voz', '--trilha'].includes(cru[i])) op[cru[i].slice(2)] = cru[++i];
  else if (['--rascunho', '--fino', '--folha', '--sem-som'].includes(cru[i])) op[cru[i].slice(2)] = true;
  else if (cru[i].startsWith('--')) parar(`Opção desconhecida: ${cru[i]}`);
  else soltos.push(cru[i]);
}
const [entrada, saida = op.folha ? 'folha.png' : 'saida.mp4'] = soltos;
if (!entrada || !fs.existsSync(entrada)) parar('Uso: node render_motion.js video.html saida.mp4 [--rascunho] [--fino] [--folha] [--voz arq] [--trilha arq] [--sem-som]');
for (const k of ['voz', 'trilha']) if (k in op && (!op[k] || !fs.existsSync(op[k]))) parar(`Áudio não encontrado: ${op[k]}`);
let chromium;
try { ({ chromium } = require('playwright')); } catch { parar('Falta o Playwright: npm i playwright && npx playwright install chromium'); }
try { execSync('ffmpeg -version', { stdio: 'ignore' }); } catch { parar('Falta o ffmpeg no computador.'); }

// Efeitos sonoros criados aqui, sem arquivo nem licença de terceiros.
const TAXA = 44100;
function efeitos(sons, dur) {
  const b = new Float32Array(Math.ceil(dur * TAXA)); let sem = 7; const ruido = () => { sem = (sem * 16807) % 2147483647; return (sem / 1073741823.5) - 1; };
  const F = {
    sopro: { d: 0.5, f: (st) => { let p = 0; return (t, x) => { const k = 0.02 + 0.28 * Math.sin(Math.PI * x) ** 2; p += k * (ruido() - p); return p * Math.sin(Math.PI * x) ** 2 * 0.5; }; } },
    estalo: { d: 0.16, f: () => (t, x) => Math.sin(6.2832 * (520 * t + 900 * t * t)) * Math.exp(-26 * t) * 0.32 },
    toque: { d: 0.04, f: () => (t) => Math.sin(6.2832 * 1900 * t) * Math.exp(-140 * t) * 0.13 },
    baque: { d: 0.5, f: () => (t) => Math.sin(6.2832 * (48 * t + 5 * (1 - Math.exp(-22 * t)))) * Math.exp(-8 * t) * 0.65 },
    sobe: { d: 0.9, f: () => { let p = 0; return (t, x) => { p += (0.03 + 0.4 * x * x) * (ruido() - p); return p * x ** 2.5 * 0.35; }; } },
  };
  for (const s of sons) {
    if (!F[s.tipo]) parar(`Som "${s.tipo}" não existe. Use: ${Object.keys(F).join(', ')}.`);
    const { d, f } = F[s.tipo]; const g = f(); const i0 = Math.round(s.em * TAXA); const n = d * TAXA;
    for (let i = 0; i < n; i++) if (i0 + i >= 0 && i0 + i < b.length) b[i0 + i] += g(i / TAXA, i / n) * s.vol * Math.min(1, (n - i) / 200, (i + 1) / 40);
  }
  const wav = Buffer.alloc(44 + b.length * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + b.length * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(TAXA, 24); wav.writeUInt32LE(TAXA * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(b.length * 2, 40);
  for (let i = 0; i < b.length; i++) wav.writeInt16LE(Math.round(32000 * Math.tanh(b[i])), 44 + i * 2);
  return wav;
}
const relogio = (s) => { const ms = Math.round(s * 1000); const d = (n, k = 2) => String(n).padStart(k, '0'); return `${d(Math.floor(ms / 3600000))}:${d(Math.floor(ms / 60000) % 60)}:${d(Math.floor(ms / 1000) % 60)},${d(ms % 1000, 3)}`; };

(async () => {
  const nav = await chromium.launch(); let quebrou = '';
  const abre = async (w, h) => {
    const p = await nav.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', (e) => { quebrou ||= e.message; });
    await p.goto(pathToFileURL(path.resolve(entrada)).href); await p.evaluate(() => document.fonts.ready);
    if (quebrou) parar(`Erro no HTML: ${quebrou}`);
    return p;
  };
  const p0 = await abre(1080, 1920);
  if (!(await p0.evaluate(() => !!window.Motion))) parar('O HTML precisa carregar scripts/motor.js.');
  const { cfg, sons, falas } = await p0.evaluate(() => ({ cfg: { dur: Motion.cfg.dur, fps: Motion.cfg.fps, w: Motion.cfg.w, h: Motion.cfg.h }, sons: Motion.sons, falas: Motion.falas }));
  await p0.setViewportSize({ width: cfg.w, height: cfg.h });
  const avisos = [];
  for (const l of await p0.evaluate(() => Motion.conferir())) {
    if (l.leu + 0.05 < l.precisa) avisos.push(`"${l.texto}": legível por ${l.leu}s, precisa de cerca de ${l.precisa}s${l.fora ? ` (mais ${l.fora}s fora da área segura)` : ''}`);
  }
  const foto = (p, t, q) => p.evaluate((x) => Motion.ir(x), t).then(() => p.screenshot({ type: 'jpeg', quality: q }));

  if (op.folha) {
    const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'folha-')); const n = 24;
    for (let i = 0; i < n; i++) fs.writeFileSync(path.join(pasta, `${String(i).padStart(3, '0')}.jpg`), await foto(p0, (cfg.dur * (i + 0.5)) / n, 80));
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', path.join(pasta, '%03d.jpg'), '-vf', `scale=${cfg.h > cfg.w ? 240 : 420}:-1,tile=${cfg.h > cfg.w ? '8x3' : '4x6'}:padding=8`, '-frames:v', '1', saida], { stdio: 'inherit' });
    fs.rmSync(pasta, { recursive: true }); await nav.close();
    avisos.forEach((a) => console.warn(`Aviso: ${a}`)); if (r.status) process.exit(1);
    console.log(`Pronto: ${saida}. Um quadro a cada ${(cfg.dur / n).toFixed(2)}s.`); return;
  }

  // Desfoque de movimento: cada quadro é a média de fatias de tempo, como numa câmera.
  const fatias = op.rascunho ? 1 : op.fino ? 8 : 4; const lote = Math.max(1, Math.min(6, os.cpus().length));
  const pags = [p0, ...(await Promise.all(Array.from({ length: lote - 1 }, () => abre(cfg.w, cfg.h))))];
  const args = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(cfg.fps * fatias), '-c:v', 'mjpeg', '-i', '-']; const mix = [];
  const audio = (arq, vol) => { args.push('-i', arq); mix.push(vol); };
  let tmp;
  if (sons.length && !op['sem-som']) { tmp = path.join(os.tmpdir(), `fx-${process.pid}.wav`); fs.writeFileSync(tmp, efeitos(sons, cfg.dur)); audio(tmp, op.voz ? 0.5 : 0.8); }
  if (op.voz) audio(op.voz, 1);
  if (op.trilha) audio(op.trilha, op.voz ? 0.16 : 0.5);
  const v = fatias > 1 ? `[0:v]tmix=frames=${fatias},select='eq(mod(n\\,${fatias})\\,${fatias - 1})',setpts=N/(${cfg.fps}*TB)[v]` : '[0:v]null[v]';
  const a = mix.length ? `;${mix.map((x, i) => `[${i + 1}:a]aresample=${TAXA},volume=${x}[a${i}]`).join(';')};${mix.map((_, i) => `[a${i}]`).join('')}amix=inputs=${mix.length}:duration=longest:normalize=0,apad,alimiter=limit=0.95[a]` : '';
  args.push('-filter_complex', v + a, '-map', '[v]'); if (mix.length) args.push('-map', '[a]', '-c:a', 'aac', '-b:a', '192k');
  args.push('-r', String(cfg.fps), '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-t', String(cfg.dur), '-movflags', '+faststart', saida);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, erro) => { ff.on('close', (c) => (c ? erro(new Error(`ffmpeg saiu com ${c}`)) : ok())); ff.on('error', erro); }); ff.stdin.on('error', () => {});
  const total = Math.round(cfg.dur * cfg.fps) * fatias;
  for (let q = 0; q < total; q += lote) {
    const imgs = await Promise.all(pags.slice(0, total - q).map((p, k) => { const n = q + k; return foto(p, (Math.floor(n / fatias) + (n % fatias) / fatias / 2) / cfg.fps, 93); }));
    for (const img of imgs) if (!ff.stdin.write(img)) await Promise.race([new Promise((r) => ff.stdin.once('drain', r)), fim]);
  }
  ff.stdin.end(); await fim; await nav.close(); if (tmp) fs.rmSync(tmp);
  const parado = spawnSync('ffmpeg', ['-i', saida, '-vf', 'freezedetect=n=-62dB:d=0.8', '-an', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  for (const m of parado.matchAll(/freeze_start: ([\d.]+)[\s\S]*?(?:freeze_duration: ([\d.]+)|$)/g)) avisos.push(`tela parada a partir de ${(+m[1]).toFixed(1)}s${m[2] ? ` por ${(+m[2]).toFixed(1)}s` : ' até o fim'}`);
  avisos.forEach((x) => console.warn(`Aviso: ${x}`));
  if (falas.length) fs.writeFileSync(saida.replace(/\.\w+$/, '') + '.srt', falas.map((f, i) => `${i + 1}\n${relogio(f.em)} --> ${relogio(f.ate)}\n${f.texto}\n`).join('\n'));
  console.log(`Pronto: ${saida} (${cfg.dur}s, ${cfg.w}x${cfg.h}${op.rascunho ? ', rascunho' : ''})`);
})().catch((e) => { console.error(e.message); process.exit(1); });
