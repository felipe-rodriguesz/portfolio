export const $ = (s, raiz = document) => raiz.querySelector(s);
export const $$ = (s, raiz = document) => [...raiz.querySelectorAll(s)];
export const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

/** Chama `acao(visivel)` quando o elemento entra ou sai da tela. */
export function aoVer(alvo, acao, opcoes) {
  const o = new IntersectionObserver((entradas) => acao(entradas.at(-1).isIntersecting), opcoes);
  o.observe(alvo);
  return o;
}

/** Chama `acao` uma única vez, na primeira vez que o elemento aparece. */
export function umaVez(alvo, acao, opcoes) {
  const o = aoVer(alvo, (visivel) => { if (visivel) { o.disconnect(); acao(); } }, opcoes);
}

/** Anima a troca de lugar: mede antes, aplica a mudança, mede depois. */
export function trocarDeLugar(itens, mudar, { duracao = 480, atraso = 18 } = {}) {
  if (menosMovimento.matches || !document.body.animate) { mudar(); return; }
  const antes = new Map(itens.map((i) => [i, i.hidden ? null : i.getBoundingClientRect()]));
  itens.forEach((i) => i.getAnimations().forEach((a) => a.id === 'lugar' && a.cancel()));
  mudar();
  itens.filter((i) => !i.hidden).forEach((item, n) => {
    const a = antes.get(item);
    const b = item.getBoundingClientRect();
    const quadros = a
      ? [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }]
      : [{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }];
    item.animate(quadros, { id: 'lugar', duration: duracao, delay: n * atraso, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
  });
}

/** Área de desenho com mouse, caneta ou dedo. Devolve pontos de 0 a 1. */
export function areaDeDesenho(tela, { comecar, mover, soltar }) {
  let ponteiro = null;
  const ponto = (e) => {
    const r = tela.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  tela.addEventListener('pointerdown', (e) => {
    if (ponteiro !== null || e.button) return;
    ponteiro = e.pointerId;
    tela.setPointerCapture(ponteiro);
    comecar(ponto(e));
  });
  tela.addEventListener('pointermove', (e) => {
    if (e.pointerId !== ponteiro) return;
    const eventos = e.getCoalescedEvents?.() ?? [];
    mover((eventos.length ? eventos : [e]).map(ponto));
  });
  const fim = (e) => {
    if (e.pointerId !== ponteiro) return;
    ponteiro = null;
    soltar();
  };
  tela.addEventListener('pointerup', fim);
  tela.addEventListener('pointercancel', fim);
}
