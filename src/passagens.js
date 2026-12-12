/*
 * Passagens: a cor de um mundo invade o seguinte em 28 colunas de pixels,
 * a mesma largura do quadro que a rede neural lê. O avanço segue a rolagem.
 */
import { $$, menosMovimento } from './util.js';
import { CORES } from './topo.js';

const COLUNAS = 28;
const acaso = (c, l) => { const v = Math.sin(c * 127.1 + l * 311.7) * 43758.5453; return v - Math.floor(v); };

export function passagens() {
  const secoes = $$('[data-fundo]');
  const faixas = [];
  secoes.forEach((secao, i) => {
    const proxima = secoes[i + 1];
    if (!proxima || proxima.dataset.fundo === secao.dataset.fundo) return;
    const tela = document.createElement('canvas');
    tela.className = 'passagem';
    tela.setAttribute('aria-hidden', 'true');
    secao.append(tela);
    secao.setAttribute('data-com-passagem', '');
    faixas.push({ tela, ctx: tela.getContext('2d'), cor: CORES[proxima.dataset.fundo][0], visivel: false, feito: -1 });
  });

  let quadro = 0;
  const pintar = (f) => {
    const r = f.tela.getBoundingClientRect();
    // Começa quando a base da faixa entra na tela e termina quando ela chega perto do topo.
    const avanco = menosMovimento.matches ? 0.5 : Math.min(1, Math.max(0, (innerHeight - r.bottom) / (innerHeight * 0.8)));
    if (Math.abs(avanco - f.feito) < 0.001) return;
    f.feito = avanco;
    const { width, height } = f.tela;
    const lado = width / COLUNAS;
    const linhas = Math.round(height / lado);
    f.ctx.clearRect(0, 0, width, height);
    f.ctx.fillStyle = f.cor;
    for (let l = 0; l < linhas; l++) {
      for (let c = 0; c < COLUNAS; c++) {
        const limite = (l + acaso(c, l) * 3.6) / (linhas + 3.6);
        const cheio = Math.min(1, Math.max(0, (avanco * 1.22 - limite) * 6));
        if (!cheio) continue;
        if (cheio === 1) { // encaixe em pixels inteiros, para não aparecer emenda
          const [x, y] = [Math.floor(c * lado), Math.floor(height - (l + 1) * lado)];
          f.ctx.fillRect(x, y, Math.ceil((c + 1) * lado) - x, Math.ceil(height - l * lado) - y);
          continue;
        }
        const s = lado * cheio;
        f.ctx.fillRect((c + 0.5) * lado - s / 2, height - (l + 0.5) * lado - s / 2, s, s);
      }
    }
  };
  const agendar = () => {
    quadro ||= requestAnimationFrame(() => { quadro = 0; faixas.forEach((f) => f.visivel && pintar(f)); });
  };
  const medir = () => {
    faixas.forEach((f) => {
      const escala = Math.min(devicePixelRatio || 1, 2);
      f.tela.width = Math.round(f.tela.clientWidth * escala);
      f.tela.height = Math.round(f.tela.clientHeight * escala);
      f.feito = -1;
      pintar(f);
    });
  };
  const olho = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      const f = faixas.find((x) => x.tela === e.target);
      f.visivel = e.isIntersecting;
      pintar(f);
    });
  }, { rootMargin: '10%' });
  faixas.forEach((f) => olho.observe(f.tela));
  let largura = 0;
  new ResizeObserver(() => {
    if (document.documentElement.clientWidth === largura) return;
    largura = document.documentElement.clientWidth;
    medir();
  }).observe(document.documentElement);
  addEventListener('scroll', agendar, { passive: true });
  menosMovimento.addEventListener('change', medir);
}
