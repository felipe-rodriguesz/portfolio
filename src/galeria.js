import { $, $$, aoVer, menosMovimento, umaVez } from './util.js';
import { marcador } from './transicoes.js';
import { CAPAS } from './capas.js';

/* Mais projetos: um anel de capas vivas, o filtro por categoria e a lista com todos os links. */
export function galeria() {
  const itens = $$('[data-galeria] > li');
  const caixa = $('[data-anel]');
  const barra = $('[data-categorias]');
  const botoes = $$('button', barra);
  const contagem = $('[data-contagem]');
  const mover = marcador(barra, $('.t-tabs-pill', barra), () => botoes.find((b) => b.getAttribute('aria-pressed') === 'true'));
  const controle = { estado() {}, focar() {} };
  const animar = relogio(caixa);

  const projetos = itens.map((li) => ({
    nome: $('strong', li).textContent,
    feitoCom: $('span:last-child', li).textContent,
    endereco: $('a', li).href,
    categoria: li.dataset.categoria,
    animar: (tela) => animar(tela, li.dataset.capa),
  }));

  barra.addEventListener('click', (e) => {
    const botao = e.target.closest('button');
    if (!botao || botao.getAttribute('aria-pressed') === 'true') return;
    const categoria = botao.value;
    botoes.forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    mover();
    const dentro = itens.filter((li) => categoria === 'todos' || li.dataset.categoria === categoria);
    itens.forEach((li) => li.toggleAttribute('data-fora', !dentro.includes(li)));
    contagem.textContent = `${dentro.length} projetos em ${botao.textContent}`;
    controle.estado({ categoria });
    if (categoria !== 'todos') controle.focar(itens.indexOf(dentro[0]));
  });

  // Passar o mouse ou o foco em um nome traz a capa dele para a frente.
  itens.forEach((li, i) => {
    const chamar = () => { controle.estado({ parado: true }); controle.focar(i); };
    const soltar = () => controle.estado({ parado: false });
    li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') chamar(); });
    li.addEventListener('pointerleave', soltar);
    li.addEventListener('focusin', () => { if (li.matches(':has(:focus-visible)')) chamar(); });
    li.addEventListener('focusout', soltar);
  });

  umaVez(caixa, () => {
    import('./anel.jsx').then(({ montarAnel }) => montarAnel(caixa, {
      projetos,
      controle,
      aoMudar: (n) => itens.forEach((li, i) => li.toggleAttribute('data-frente', i === n)),
      aoPronto: () => {
        const categoria = botoes.find((b) => b.getAttribute('aria-pressed') === 'true').value;
        if (categoria !== 'todos') controle.estado({ categoria });
      },
    })).catch(() => { caixa.hidden = true; }); // sem o anel, a lista continua completa
  }, { rootMargin: '700px' });
}

/* Um relógio só para todas as capas, que anda apenas enquanto o anel está na tela. */
function relogio(caixa) {
  const capas = new Set();
  let visivel = false;
  let quadro = 0;
  let antes = 0;
  const passo = (agora) => {
    const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016);
    antes = agora;
    capas.forEach((c) => { c.t += dt; c.desenhar(c.t); });
    quadro = visivel ? requestAnimationFrame(passo) : 0;
  };
  const andar = () => {
    if (!visivel || quadro || menosMovimento.matches) return;
    antes = performance.now();
    quadro = requestAnimationFrame(passo);
  };
  aoVer(caixa, (v) => { visivel = v; andar(); });
  return (tela, nome) => {
    const c = { t: 3, desenhar: CAPAS[nome](tela.getContext('2d'), tela.width, tela.height) };
    c.desenhar(c.t);
    capas.add(c);
    andar();
    return () => capas.delete(c);
  };
}
