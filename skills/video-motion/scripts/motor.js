// Motor de motion. O quadro depende só do tempo: mesmo t, mesma imagem.
// Uso no HTML: Motion.video({dur: 12}); Motion.anima('#titulo', {y: [120, 0], op: [0, 1]}, 0.2, 0.7, 'saida', 0.04);
(() => {
  const preso = (x) => Math.min(1, Math.max(0, x));
  const CURVAS = {
    linear: (x) => x,
    saida: (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)), // chega rápido e assenta: entradas
    entrada: (x) => (x <= 0 ? 0 : 2 ** (10 * x - 10)), // sai acelerando: saídas e quedas
    ambos: (x) => (x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2), // câmera e troca de lugar
    suave: (x) => 1 - (1 - x) ** 3,
    passa: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, // passa do ponto e volta
    mola: (x) => (x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9.42 * x)),
  };
  const BASE = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, rx: 0, ry: 0, inclina: 0, op: 1, blur: 0, traco: 1, num: 0, cz: 1, cr: 0 };
  const trilhos = new Map(); const derivas = []; const M = { sons: [], falas: [], cfg: { dur: 10, fps: 30, w: 1080, h: 1920 }, CURVAS };
  const lista = (a) => (typeof a === 'string' ? [...document.querySelectorAll(a)] : a instanceof Element ? [a] : [...a]);
  const trilho = (el) => { if (!trilhos.has(el)) trilhos.set(el, {}); return trilhos.get(el); };
  const curva = (c) => { const f = typeof c === 'function' ? c : CURVAS[c]; if (!f) throw new Error(`Curva "${c}" não existe. Use: ${Object.keys(CURVAS).join(', ')}.`); return f; };

  M.video = (c) => Object.assign(M.cfg, c);

  // props: {y: [de, para]} ou {y: para}, que parte de onde a propriedade parou.
  M.anima = (alvo, props, em = 0, dur = 0.6, c = 'saida', passo = 0) => {
    const els = lista(alvo); if (!els.length) throw new Error(`Nada encontrado para animar: ${alvo}`);
    const f = curva(c);
    els.forEach((el, i) => {
      const t = trilho(el);
      for (const [p, v] of Object.entries(props)) {
        const segs = (t[p] ||= []); const a = em + i * passo;
        const antes = [...segs].filter((s) => s.a <= a).sort((m, n) => m.a - n.a).pop();
        const [de, para] = Array.isArray(v) ? v : [antes ? antes.para : BASE[p] ?? 0, v];
        segs.push({ a, b: a + dur, de, para, f }); segs.sort((m, n) => m.a - n.a);
      }
    });
    return em + dur + passo * (els.length - 1); // hora em que tudo termina
  };

  // Vida mínima para o que está parado. Pequeno: 4 a 14 px, até 1 grau.
  M.deriva = (alvo, amp, periodo = 5) => lista(alvo).forEach((el, i) => { trilho(el); derivas.push({ el, amp, periodo, fase: i * 1.7 }); });

  // O elemento só existe entre "em" e "ate".
  M.vida = (alvo, em, ate = 1e9) => lista(alvo).forEach((el) => { trilho(el).vida = [em, ate]; });

  // Câmera sobre #mundo: x e y são o ponto do mundo no centro do quadro.
  M.camera = (em, { x, y, z, r }, dur = 1, c = 'ambos') => {
    const p = {}; if (x !== undefined) p.cx = x; if (y !== undefined) p.cy = y; if (z !== undefined) p.cz = z; if (r !== undefined) p.cr = r;
    BASE.cx = M.cfg.w / 2; BASE.cy = M.cfg.h / 2;
    return M.anima('#mundo', p, em, dur, c);
  };

  // Separa o texto em palavras ou letras, cada uma atrás de uma máscara. Devolve as partes para animar.
  M.quebra = (alvo, por = 'palavra', mascara = true) => {
    const partes = [];
    lista(alvo).forEach((el) => {
      const anda = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nos = []; while (anda.nextNode()) nos.push(anda.currentNode);
      nos.forEach((no) => {
        const novo = document.createDocumentFragment();
        no.textContent.split(/(\s+)/).forEach((pal) => {
          if (!pal) return; if (/^\s+$/.test(pal)) { novo.append(' '); return; }
          const grupo = document.createElement('span'); grupo.style.cssText = 'display:inline-block;white-space:nowrap';
          (por === 'letra' ? [...pal] : [pal]).forEach((x) => {
            const fora = document.createElement('span'); const dentro = document.createElement('span');
            fora.style.cssText = `display:inline-block;vertical-align:top;${mascara ? 'overflow:clip;overflow-clip-margin:0;padding:.14em .04em .2em;margin:-.14em -.04em -.2em' : ''}`;
            dentro.style.cssText = 'display:inline-block'; dentro.textContent = x; fora.append(dentro); grupo.append(fora); partes.push(dentro);
          });
          novo.append(grupo);
        });
        no.replaceWith(novo);
      });
    });
    return partes;
  };

  M.som = (tipo, em, vol = 1) => M.sons.push({ tipo, em, vol }); // sopro, estalo, toque, baque, sobe
  M.fala = (em, ate, texto) => M.falas.push({ em, ate, texto }); // vira legenda .srt

  const valor = (segs, t, p) => {
    if (!segs || !segs.length) return BASE[p] ?? 0;
    let s = segs[0]; for (const k of segs) if (k.a <= t) s = k;
    const x = s.b > s.a ? preso((t - s.a) / (s.b - s.a)) : +(t >= s.a);
    const m = (d, a) => (p === 'cz' ? d * (a / d) ** s.f(x) : d + (a - d) * s.f(x));
    return Array.isArray(s.de) ? s.de.map((d, i) => m(d, s.para[i])) : m(s.de, s.para);
  };

  M.ir = (t) => {
    for (const [el, tr] of trilhos) {
      const v = (p) => valor(tr[p], t, p);
      if (tr.vida) { const viva = t >= tr.vida[0] && t < tr.vida[1]; el.style.visibility = viva ? '' : 'hidden'; el.style.display = viva ? '' : 'none'; if (!viva) continue; }
      let dx = 0; let dy = 0; let dr = 0;
      for (const d of derivas) if (d.el === el) { const w = (6.2832 * t) / d.periodo + d.fase; dx += (d.amp.x || 0) * Math.sin(w * 0.8); dy += (d.amp.y || 0) * Math.sin(w); dr += (d.amp.r || 0) * Math.cos(w * 0.7); }
      if (tr.cx || tr.cy || tr.cz || tr.cr) {
        el.style.transformOrigin = '0 0';
        el.style.transform = `translate(${M.cfg.w / 2 + dx}px,${M.cfg.h / 2 + dy}px) scale(${v('cz')}) rotate(${v('cr') + dr}deg) translate(${-v('cx')}px,${-v('cy')}px)`;
      } else {
        const tres = tr.rx || tr.ry ? 'perspective(1600px) ' : '';
        el.style.transform = `${tres}translate(${v('x') + dx}px,${v('y') + dy}px) rotate(${v('r') + dr}deg)${tres ? ` rotateX(${v('rx')}deg) rotateY(${v('ry')}deg)` : ''} skewX(${v('inclina')}deg) scale(${v('s') * v('sx')},${v('s') * v('sy')})`;
      }
      if (tr.op) el.style.opacity = preso(v('op'));
      if (tr.blur) { const b = v('blur'); el.style.filter = b > 0.05 ? `blur(${b}px)` : ''; }
      if (tr.traco) { el.setAttribute('pathLength', 1); el.style.strokeDasharray = '1 1'; el.style.strokeDashoffset = 1 - v('traco'); }
      if (tr.num) el.textContent = Math.round(v('num')).toLocaleString('pt-BR');
      if (tr.circulo) { const [r, x, y] = v('circulo'); el.style.clipPath = `circle(${Math.max(0, r)}px at ${x}px ${y}px)`; }
      if (tr.corte) { const [c, d, b, e] = v('corte'); el.style.clipPath = `inset(${c}% ${d}% ${b}% ${e}%)`; }
      for (const p in tr) if (p.startsWith('--')) el.style.setProperty(p, v(p));
    }
  };

  // Mede [data-ler]: por quanto tempo cada texto fica visível, parado e dentro da área segura.
  M.conferir = () => {
    const { w, h, dur } = M.cfg; const seg = M.cfg.seguro || (h > w ? { c: 0.11, b: 0.2, l: 0.055 } : { c: 0.05, b: 0.08, l: 0.05 });
    const opac = (el) => { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none') return 0; o *= +s.opacity; } return o; };
    return [...document.querySelectorAll('[data-ler]')].map((el) => {
      const n = el.innerText.trim().split(/\s+/).length; let bom = 0; let foraDaArea = 0; const nucleo = [...el.querySelectorAll('span')].filter((s) => !s.children.length);
      for (let t = 0; t < dur; t += 0.1) {
        M.ir(t); if (opac(el) < 0.9) continue;
        const alvos = nucleo.length ? nucleo : [el];
        const g = document.createRange(); g.selectNodeContents(el); const cs = nucleo.length ? nucleo.map((x) => x.parentElement.getBoundingClientRect()) : [...g.getClientRects()];
        const r = { left: Math.min(...cs.map((c) => c.left)), right: Math.max(...cs.map((c) => c.right)), top: Math.min(...cs.map((c) => c.top)), bottom: Math.max(...cs.map((c) => c.bottom)) }; if (r.right < 0 || r.left > w || r.bottom < 0 || r.top > h) continue;
        const pronto = alvos.every((a) => { const q = a.getBoundingClientRect(); const m = (nucleo.length ? a.parentElement : a).getBoundingClientRect(); return opac(a) > 0.9 && Math.abs(q.top + q.height / 2 - m.top - m.height / 2) < q.height * 0.12; });
        if (!pronto) continue;
        if (r.left >= w * seg.l - 1 && r.right <= w * (1 - seg.l) + 1 && r.top >= h * seg.c && r.bottom <= h * (1 - seg.b)) bom += 0.1; else foraDaArea += 0.1;
      }
      return { texto: el.innerText.trim().replace(/\s+/g, ' ').slice(0, 40), leu: +bom.toFixed(1), precisa: +(0.4 + 0.25 * n).toFixed(1), fora: +foraDaArea.toFixed(1) };
    });
  };
  window.Motion = M;
})();
