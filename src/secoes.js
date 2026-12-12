import { $, $$, menosMovimento, trocarDeLugar, umaVez } from './util.js';
import { marcador, transformarTexto, trocarNumero, trocarTexto } from './transicoes.js';

/* MEIU: abas verticais. Pelo teclado, a troca é imediata. */
export function etapasMeiu() {
  const lista = $('[data-etapas]');
  const palco = $('[data-palco]');
  const abas = $$('[role="tab"]', lista);
  const mover = marcador(lista, $('.etapas-marca', lista), () => abas.find((a) => a.getAttribute('aria-selected') === 'true'), 'y');
  const abrir = (aba, teclado) => {
    palco.toggleAttribute('data-teclado', teclado);
    abas.forEach((a) => {
      const ativa = a === aba;
      a.setAttribute('aria-selected', String(ativa));
      a.tabIndex = ativa ? 0 : -1;
      document.getElementById(a.getAttribute('aria-controls')).toggleAttribute('data-ativa', ativa);
    });
    mover(!teclado);
  };
  lista.addEventListener('click', (e) => {
    const aba = e.target.closest('[role="tab"]');
    if (aba) abrir(aba, false);
  });
  setasDoTeclado(lista, abas, (aba) => abrir(aba, true));
}

/** Setas, Home e End percorrem um grupo de abas. */
export function setasDoTeclado(lista, abas, abrir) {
  lista.addEventListener('keydown', (e) => {
    const i = abas.indexOf(document.activeElement);
    if (i < 0) return;
    const alvo = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key];
    if (alvo === undefined) return;
    e.preventDefault();
    const aba = abas.at(alvo % abas.length);
    aba.focus();
    abrir(aba);
  });
}

/* DevRoast: comparador, nota e modo roast. */
export function devRoast() {
  const comparador = $('[data-comparador]');
  const faixa = $('[data-faixa]');
  const cortar = () => comparador.style.setProperty('--corte', `${faixa.value}%`);
  faixa.value = 38;
  faixa.addEventListener('input', cortar);
  cortar();

  const nota = $('[data-nota]');
  const valor = nota.textContent.trim();
  umaVez(nota, () => trocarNumero(nota, valor, '9,4'), { threshold: 1 });

  const fala = $('[data-fala]');
  const chave = $('[data-roast]');
  const trilho = $('.trilho', chave);
  const falas = {
    false: fala.textContent,
    true: 'Parabéns, você criou um banco de dados público. Qualquer pessoa com uma aspa simples agora é administradora.',
  };
  chave.addEventListener('click', () => {
    const ligado = chave.getAttribute('aria-checked') !== 'true';
    chave.setAttribute('aria-checked', String(ligado));
    trilho.classList.add('is-init');
    trilho.dataset.on = String(ligado);
    trocarTexto(fala, falas[ligado]);
    document.dispatchEvent(new CustomEvent('roast', { detail: ligado }));
  });
}

/* Gerenciador de tarefas: a tela cresce com a rolagem. Sem isso, a vitrine parada volta. */
export function entradaNoSistema() {
  const caixa = $('[data-entrada]');
  if (menosMovimento.matches) return;
  const tela = (seletor) => { const i = $(seletor); return { src: i.src, alt: i.alt }; };
  umaVez(caixa, () => {
    import('./entrada.jsx')
      .then(({ montarEntrada }) => montarEntrada(caixa, { desktop: tela('.vitrine-desktop'), celular: tela('.vitrine-celular') }))
      .catch(() => document.documentElement.classList.add('sem-entrada'));
  }, { rootMargin: '1500px' });
}

/* Traz para a frente as tecnologias do projeto escolhido. */
export function tecnologias() {
  const itens = $$('[data-tecnologias] li');
  const filtro = $('[data-filtro]');
  filtro.addEventListener('click', (e) => {
    const botao = e.target.closest('button');
    if (!botao) return;
    const ligar = botao.getAttribute('aria-pressed') !== 'true';
    $$('button', filtro).forEach((b) => b.setAttribute('aria-pressed', String(ligar && b === botao)));
    trocarDeLugar(itens, () => itens.forEach((li) => {
      const fora = ligar && !li.dataset.em.split(' ').includes(botao.value);
      li.toggleAttribute('data-fora', fora);
      li.style.order = fora ? 1 : 0;
    }));
  });
}

/* Sobre: as palavras acendem conforme a leitura avança. */
export function textoQueAcende() {
  if (menosMovimento.matches || !CSS.supports('animation-timeline: view()')) return;
  $$('[data-acende] p').forEach((p) => {
    p.replaceChildren(...p.textContent.split(/(\s+)/).map((parte) => {
      if (!parte.trim()) return document.createTextNode(parte);
      const palavra = document.createElement('span');
      palavra.className = 'palavra';
      palavra.textContent = parte;
      return palavra;
    }));
  });
}

/* O logo em raios, no fim da página. Sem gráficos 3D, o espaço dele some. */
export function logoEmRaios() {
  const caixa = $('[data-raio]');
  umaVez(caixa, () => {
    const teste = document.createElement('canvas').getContext('webgl2');
    if (!teste) { caixa.hidden = true; return; }
    teste.getExtension('WEBGL_lose_context')?.loseContext();
    import('./raio.jsx').then(({ montarRaio }) => montarRaio(caixa)).catch(() => { caixa.hidden = true; });
  }, { rootMargin: '500px' });
}

/* Copiar e-mail, com a confirmação do próprio Felipe. */
export function copiarEmail() {
  const botao = $('[data-copiar]');
  const rotulo = $('[data-rotulo]', botao);
  const joinha = $('[data-joinha]');
  const aviso = $('[data-aviso]');
  let volta = 0;
  botao.addEventListener('click', async () => {
    clearTimeout(volta);
    try {
      await navigator.clipboard.writeText(botao.dataset.copiar);
      aviso.textContent = 'E-mail copiado';
      transformarTexto(rotulo, 'E-mail copiado');
      joinha.setAttribute('data-visivel', '');
      document.dispatchEvent(new Event('email-copiado'));
    } catch {
      transformarTexto(rotulo, 'Não copiou');
      aviso.textContent = 'Não foi possível copiar. Selecione o endereço e copie.';
    }
    volta = setTimeout(() => {
      transformarTexto(rotulo, 'Copiar e-mail');
      aviso.textContent = '';
      joinha.removeAttribute('data-visivel');
    }, 2600);
  });
}
