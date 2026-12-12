import { $, $$ } from './util.js';
import { marcador } from './transicoes.js';

export const CORES = {
  violeta: ['#5a2bf2', '#fff'],
  tinta: ['#170b3f', '#fff'],
  meiu: ['#dcefe2', '#0f3325'],
  devroast: ['#0c0d0c', '#f2f5f2'],
  tarefas: ['#dcff6e', '#14150d'],
  papel: ['#f3f0fd', '#170b3f'],
};

/* O topo assume a cor da seção que está por baixo e marca o link atual. */
export function topoPorSecao() {
  const topo = $('[data-topo]');
  const nav = $('nav', topo);
  const links = $$('a', nav);
  const tema = $('meta[name="theme-color"]');
  const mover = marcador(nav, $('.topo-marca', nav), () => links.find((l) => l.hasAttribute('aria-current')));
  let observador;
  let altura = 0;

  const aoCruzar = (entradas) => {
    const atual = entradas.find((e) => e.isIntersecting)?.target;
    if (!atual) return;
    const [fundo, texto] = CORES[atual.dataset.fundo];
    topo.style.setProperty('--topo-fundo', fundo);
    topo.style.setProperty('--topo-texto', texto);
    tema.content = fundo;
    const tinhaMarca = !nav.hasAttribute('data-sem-marca');
    links.forEach((link) => {
      if (atual.closest(link.hash)) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    mover(tinhaMarca);
  };
  // Observa só uma linha, no meio do topo.
  const observar = () => {
    if (altura === innerHeight) return;
    altura = innerHeight;
    observador?.disconnect();
    observador = new IntersectionObserver(aoCruzar, { rootMargin: `-40px 0px ${-(innerHeight - 41)}px 0px` });
    $$('[data-fundo]').forEach((s) => observador.observe(s));
  };
  mover(false);
  observar();
  addEventListener('resize', observar);
}
