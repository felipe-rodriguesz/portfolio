import { $, $$, aoVer, menosMovimento, trocarDeLugar } from './util.js';
import { marcador } from './transicoes.js';
import { CAPAS } from './capas.js';

/* Mais projetos: abas por categoria e capas que funcionam como miniaturas do projeto. */
export function galeria() {
  const itens = $$('[data-galeria] > li');
  const barra = $('[data-categorias]');
  const botoes = $$('button', barra);
  const contagem = $('[data-contagem]');
  const mover = marcador(barra, $('.t-tabs-pill', barra), () => botoes.find((b) => b.getAttribute('aria-pressed') === 'true'));

  barra.addEventListener('click', (e) => {
    const botao = e.target.closest('button');
    if (!botao || botao.getAttribute('aria-pressed') === 'true') return;
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    mover();
    trocarDeLugar(itens, () => itens.forEach((li) => { li.hidden = botao.value !== 'todos' && li.dataset.categoria !== botao.value; }));
    const n = itens.filter((li) => !li.hidden).length;
    contagem.textContent = `${n} projetos em ${botao.textContent}`;
  });

  // Um relógio só para todas as capas; cada uma roda apenas enquanto está na tela.
  const ativas = new Set();
  let quadro = 0;
  let antes = 0;
  const passo = (agora) => {
    const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016);
    antes = agora;
    ativas.forEach((c) => {
      c.vontade += ((c.perto ? 2.6 : 1) - c.vontade) * 0.08;
      c.t += dt * c.vontade;
      c.desenhar(c.t);
    });
    quadro = ativas.size ? requestAnimationFrame(passo) : 0;
  };
  itens.forEach((li) => {
    const tela = $('canvas', li);
    const c = { t: 3, vontade: 1, perto: false, desenhar: CAPAS[tela.dataset.capa](tela.getContext('2d'), tela.width, tela.height) };
    c.desenhar(c.t);
    li.addEventListener('pointerenter', (e) => { c.perto = e.pointerType === 'mouse'; });
    li.addEventListener('pointerleave', () => { c.perto = false; });
    aoVer(tela, (visivel) => {
      if (visivel && !menosMovimento.matches) ativas.add(c); else ativas.delete(c);
      if (ativas.size && !quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); }
    });
  });
}
