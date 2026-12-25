// Padrão Trena: os gestos fixos da identidade. Carregue depois de motor.js.
// Puxa, trava, recolhe. Cada gesto traz curva, tempo e som, para todo vídeo parecer da mesma mão.
(() => {
  const M = window.Motion; const T = {}; const el = (a) => (typeof a === 'string' ? document.querySelector(a) : a);

  // Desenha a fita graduada e a caixa. passo: pixels entre dois números.
  T.monta = (alvo, { comp = 3000, passo = 120 } = {}) => {
    const f = el(alvo); let g = '';
    for (let i = 1; i * passo / 10 <= comp; i++) { const x = i * passo / 10; const h = i % 10 === 0 ? 84 : i % 5 === 0 ? 34 : 20; g += `<path d="M${x} 0V${h}" stroke="var(--tinta)" stroke-width="${i % 10 === 0 ? 5 : 3}"/>`; }
    for (let n = 1; n * passo <= comp; n++) g += `<text x="${n * passo - 12}" y="74" text-anchor="end" font-size="46" font-weight="800" fill="var(--${n % 5 ? 'tinta' : 'marca'})">${n}</text>`;
    f.innerHTML = `<div class="corpo" style="width:${comp}px"><svg width="${comp}" height="84">${g}</svg></div><i class="gancho"></i>
<svg class="caixa" viewBox="0 0 252 252"><path d="M34 0H176C218 0 252 34 252 76V218C252 237 237 252 218 252H0V34C0 15 15 0 34 0Z" fill="var(--tinta)"/><circle cx="134" cy="112" r="74" fill="var(--fita)"/><circle cx="134" cy="112" r="20" fill="var(--tinta)"/><path d="M0 142H26V226H0Z" fill="var(--fita)"/></svg>`;
    return f;
  };
  // Puxa: estica até "ate" e trava com um tranco. Devolve a hora da trava.
  T.puxa = (alvo, ate, em, dur = 0.8, vol = 1) => {
    M.anima(alvo, { '--l': ate + 26 }, em, dur, 'ambos'); M.anima(alvo, { '--l': ate }, em + dur, 0.34, 'mola');
    M.som('sobe', em + dur - 0.86, 0.45 * vol); M.som('estalo', em + dur, vol); return em + dur;
  };
  // Recolhe: volta de uma vez. Guarde para a virada do vídeo, uma vez só.
  T.recolhe = (alvo, ate, em, dur = 0.42) => {
    M.anima(alvo, { '--l': ate }, em, dur, 'entrada'); M.som('sopro', em, 1); M.som('baque', em + dur, 1); return em + dur;
  };
  // Título: as palavras sobem de trás da linha.
  T.titulo = (alvo, em, passo = 0.07) => { const p = M.quebra(alvo); return M.anima(p, { y: [el(alvo).offsetHeight * 0.75, 0] }, em, 0.6, 'saida', passo); };
  T.some = (alvo, em) => M.anima(alvo, { y: -90, op: [1, 0] }, em, 0.24, 'entrada');
  // Balão: nasce do canto de quem fala.
  T.balao = (alvo, em) => { M.anima(alvo, { s: [0, 1] }, em, 0.6, 'mola'); M.som('estalo', em + 0.04, 0.8); };
  // Corte no embalo: a cena A sai andando e a B já entra andando, no mesmo rumo e na mesma velocidade.
  T.corte = (de, para, em, rumo = 'esquerda', dur = 0.3) => {
    const { w, h } = M.cfg; const [p, d] = { esquerda: ['x', -w], direita: ['x', w], sobe: ['y', -h], desce: ['y', h] }[rumo].map((v) => (typeof v === 'number' ? v * 0.12 : v));
    M.anima(de, { [p]: [0, d] }, em - dur, dur, 'entrada'); M.anima(para, { [p]: [-d, 0] }, em, dur * 1.3, 'saida');
    el(de).style.background ||= 'var(--base)'; M.vida(para, em); M.som('sopro', em - 0.25, 0.6);
  };
  // Inunda: a cor da fita toma o quadro a partir de um ponto. Marca o fecho.
  T.inunda = (alvo, x, y, em, dur = 0.55) => { M.vida(alvo, em); M.anima(alvo, { circulo: [[0, x, y], [2300, x, y]] }, em, dur, 'ambos'); };
  // Tranco: a câmera sente o impacto.
  T.tranco = (em, forca = 14) => { M.anima('#quadro', { y: [0, forca] }, em, 0.05, 'suave'); M.anima('#quadro', { y: 0 }, em + 0.05, 0.4, 'mola'); };
  window.Trena = T;
})();
