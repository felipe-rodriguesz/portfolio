import { lerPesos, prever } from './leopanet.js?v=mundos-1';

const $ = (s, raiz = document) => raiz.querySelector(s);
const $$ = (s, raiz = document) => [...raiz.querySelectorAll(s)];
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

topoPorSecao();
redeNeural();
etapasMeiu();
devRoast();
tecnologias();
copiarEmail();

/* O topo assume a cor da seção que está por baixo e marca o link atual. */
function topoPorSecao() {
  const cores = {
    violeta: ['#5a2bf2', '#fff'],
    tinta: ['#170b3f', '#fff'],
    meiu: ['#dcefe2', '#0f3325'],
    devroast: ['#0c0d0c', '#f2f5f2'],
    tarefas: ['#dcff6e', '#14150d'],
    papel: ['#f3f0fd', '#170b3f'],
  };
  const topo = $('[data-topo]');
  const links = $$('nav a', topo);
  const tema = $('meta[name="theme-color"]');
  let observador;

  const aoCruzar = (entradas) => {
    const atual = entradas.find((e) => e.isIntersecting)?.target;
    if (!atual) return;
    const [fundo, texto] = cores[atual.dataset.fundo];
    topo.style.setProperty('--topo-fundo', fundo);
    topo.style.setProperty('--topo-texto', texto);
    tema.content = fundo;
    links.forEach((link) => {
      if (atual.closest(link.hash)) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  // Observa só uma linha, no meio do topo.
  const observar = () => {
    observador?.disconnect();
    observador = new IntersectionObserver(aoCruzar, { rootMargin: `-40px 0px ${-(innerHeight - 41)}px 0px` });
    $$('[data-fundo]').forEach((s) => observador.observe(s));
  };
  observar();
  addEventListener('resize', observar);
}

/* Desenho → 28×28 → previsão, a cada quadro. */
function redeNeural() {
  const secao = $('.rede');
  const caixa = $('[data-lousa]', secao);
  const tela = $('#lousa');
  const ctx = tela.getContext('2d');
  const digitos = $$('[data-digitos] li', secao);
  const leitura = $('[data-leitura]', secao);
  const limpar = $('[data-limpar]', secao);
  const mapas = Object.fromEntries($$('[data-mapa]', secao).map((c) => [c.dataset.mapa, c.getContext('2d')]));
  const textoInicial = leitura.textContent;
  const reduzida = Object.assign(document.createElement('canvas'), { width: 28, height: 28 });
  const rctx = reduzida.getContext('2d', { willReadFrequently: true });
  const LADO = tela.width;

  let tracos = []; // cada traço é uma lista de [x, y], de 0 a 1
  let pesos = null;
  let carregando = null;
  let ponteiro = null;
  let ultima = null;
  let quadro = 0;
  let proximoExemplo = 0;
  let exemploAtual = null; // objeto do exemplo na tela; null quando o desenho é da pessoa

  // Letra de mão dos exemplos
  const { PI } = Math;
  const passos = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const reta = ([ax, ay], [bx, by], n = 12) => passos(n, (t) => [ax + (bx - ax) * t, ay + (by - ay) * t]);
  const arco = (cx, cy, rx, ry, de, ate) => passos(22, (t) => [cx + rx * Math.cos(de + (ate - de) * t), cy + ry * Math.sin(de + (ate - de) * t)]);
  const exemplos = [
    [[...arco(0.49, 0.35, 0.17, 0.15, -PI * 0.85, PI * 0.5), ...arco(0.49, 0.66, 0.2, 0.17, -PI * 0.5, PI * 0.85)]],
    [[...reta([0.3, 0.24], [0.7, 0.24]), ...reta([0.7, 0.24], [0.43, 0.82], 16)]],
    [[...arco(0.5, 0.36, 0.18, 0.15, -PI * 0.95, PI * 0.15), ...reta([0.66, 0.43], [0.3, 0.8], 14), ...reta([0.3, 0.8], [0.73, 0.79])]],
    [[...reta([0.4, 0.2], [0.29, 0.56]), ...reta([0.29, 0.56], [0.74, 0.55])], reta([0.62, 0.28], [0.58, 0.84], 16)],
  ];

  function tracar(c, pontos, escala, dx, dy) {
    const p = pontos.map(([x, y]) => [x * escala + dx, y * escala + dy]);
    c.beginPath();
    c.moveTo(...p[0]);
    if (p.length === 1) c.lineTo(p[0][0] + 0.01, p[0][1]);
    for (let i = 1; i < p.length; i++) {
      const [ax, ay] = p[i - 1];
      c.quadraticCurveTo(ax, ay, (ax + p[i][0]) / 2, (ay + p[i][1]) / 2);
    }
    c.lineTo(...p.at(-1));
    c.stroke();
  }

  // Mesmo preparo do MNIST: o número cabe em 20×20 e o centro de massa vai para o meio do quadro.
  function reduzir() {
    const todos = tracos.flat();
    const xs = todos.map((p) => p[0]);
    const ys = todos.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const escala = 18 / Math.max(x1 - x0, y1 - y0, 0.12);
    const desenhar = (dx, dy) => {
      rctx.fillStyle = '#000';
      rctx.fillRect(0, 0, 28, 28);
      rctx.strokeStyle = '#fff';
      rctx.lineWidth = 2.5;
      rctx.lineCap = 'round';
      rctx.lineJoin = 'round';
      tracos.forEach((t) => tracar(rctx, t, escala, dx, dy));
      const { data } = rctx.getImageData(0, 0, 28, 28);
      return Uint8ClampedArray.from({ length: 784 }, (_, i) => data[i * 4]);
    };
    const dx = 14 - ((x0 + x1) / 2) * escala;
    const dy = 14 - ((y0 + y1) / 2) * escala;
    const pixels = desenhar(dx, dy);
    let massa = 0;
    let mx = 0;
    let my = 0;
    pixels.forEach((v, i) => { massa += v; mx += v * (i % 28); my += v * Math.floor(i / 28); });
    return massa ? desenhar(dx + 13.5 - mx / massa, dy + 13.5 - my / massa) : pixels;
  }

  const FUNDO = [36, 18, 95];
  const BRILHO = [155, 245, 220];
  function pintar(nome, dados, canais, lado, colunas, vao) {
    const c = mapas[nome];
    const { width, height } = c.canvas;
    const img = c.createImageData(width, height);
    const n = lado * lado;
    for (let k = 0; k < canais; k++) {
      const ox = (k % colunas) * (lado + vao);
      const oy = Math.floor(k / colunas) * (lado + (nome === 'm1' ? 2 : 1));
      let max = 1e-6;
      for (let i = 0; i < n; i++) max = Math.max(max, dados[k * n + i]);
      for (let i = 0; i < n; i++) {
        const v = dados[k * n + i] / max;
        const p = ((oy + Math.floor(i / lado)) * width + ox + (i % lado)) * 4;
        for (let q = 0; q < 3; q++) img.data[p + q] = FUNDO[q] + (BRILHO[q] - FUNDO[q]) * v;
        img.data[p + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
  }
  function pintarMapas(entrada, mapas1, mapas2) {
    pintar('entrada', entrada, 1, 28, 1, 0);
    pintar('m1', mapas1, 6, 14, 3, 2);
    pintar('m2', mapas2, 16, 5, 8, 1);
  }

  function mostrar({ probabilidades: p, mapas1, mapas2 }, pixels) {
    pintarMapas(pixels, mapas1, mapas2);
    const escolha = p.indexOf(Math.max(...p));
    digitos.forEach((li, i) => {
      li.style.fontVariationSettings = `'wght' ${Math.round(140 + 760 * p[i])}, 'wdth' ${Math.round(70 + 50 * p[i])}`;
      li.toggleAttribute('data-escolha', i === escolha);
    });
    ultima = { escolha, certeza: p[escolha] };
  }

  // O texto só muda quando o traço termina, para não atropelar leitores de tela.
  function anunciar() {
    if (!ultima) return;
    const { escolha, certeza } = ultima;
    const pct = Math.min(99, Math.round(certeza * 100));
    if (certeza > 0.9) leitura.textContent = `Li um ${escolha}, com ${pct}% de certeza.`;
    else if (certeza > 0.55) leitura.textContent = `Acho que é um ${escolha}, mas só com ${pct}% de certeza.`;
    else leitura.textContent = `Fiquei em dúvida. Meu melhor palpite é ${escolha}.`;
  }

  function desenharAgora() {
    ctx.clearRect(0, 0, LADO, LADO);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = LADO * 0.07;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    tracos.forEach((t) => tracar(ctx, t, LADO, 0, 0));
    if (!pesos || !tracos.length) return;
    const pixels = reduzir();
    mostrar(prever(pixels, pesos), pixels);
  }
  function atualizar() {
    quadro ||= requestAnimationFrame(() => { quadro = 0; desenharAgora(); });
  }
  function concluir() {
    cancelAnimationFrame(quadro);
    quadro = 0;
    desenharAgora();
    anunciar();
  }

  function zerar() {
    exemploAtual = null;
    tracos = [];
    ultima = null;
    ctx.clearRect(0, 0, LADO, LADO);
    pintarMapas(new Float32Array(784), new Float32Array(1176), new Float32Array(400));
    digitos.forEach((li) => { li.style.fontVariationSettings = ''; li.removeAttribute('data-escolha'); });
    limpar.disabled = true;
    caixa.removeAttribute('data-usada');
    leitura.textContent = textoInicial;
  }
  function marcarUso() {
    caixa.setAttribute('data-usada', '');
    limpar.disabled = false;
  }

  function carregar() {
    carregando ??= fetch('assets/rede/leopanet.bin')
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.arrayBuffer(); })
      .then((b) => { pesos = lerPesos(b); if (tracos.length) concluir(); })
      .catch(() => {
        carregando = null;
        leitura.textContent = 'A rede não carregou. Verifique a conexão e desenhe de novo.';
      });
    return carregando;
  }

  const ponto = (e) => {
    const r = tela.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  tela.addEventListener('pointerdown', (e) => {
    if (ponteiro !== null || e.button) return;
    if (exemploAtual) zerar(); // o primeiro traço da pessoa substitui o exemplo
    ponteiro = e.pointerId;
    tela.setPointerCapture(ponteiro);
    marcarUso();
    carregar();
    tracos.push([ponto(e)]);
    atualizar();
  });
  tela.addEventListener('pointermove', (e) => {
    if (e.pointerId !== ponteiro) return;
    const eventos = e.getCoalescedEvents?.() ?? [];
    tracos.at(-1).push(...(eventos.length ? eventos : [e]).map(ponto));
    atualizar();
  });
  const soltar = (e) => {
    if (e.pointerId !== ponteiro) return;
    ponteiro = null;
    concluir();
  };
  tela.addEventListener('pointerup', soltar);
  tela.addEventListener('pointercancel', soltar);
  limpar.addEventListener('click', () => { zerar(); $('[data-exemplo]', secao).focus({ preventScroll: true }); });

  async function mostrarExemplo() {
    zerar();
    const modelo = exemplos[proximoExemplo++ % exemplos.length];
    const este = exemploAtual = {};
    marcarUso();
    await carregar();
    if (exemploAtual !== este) return;
    if (menosMovimento.matches) {
      tracos = modelo;
      concluir();
      return;
    }
    const total = modelo.reduce((n, t) => n + t.length, 0);
    const inicio = performance.now();
    requestAnimationFrame(function passo(agora) {
      if (exemploAtual !== este) return;
      const t = Math.min(1, Math.max(0, (agora - inicio) / 900));
      let restam = Math.max(1, Math.ceil((t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2) * total));
      tracos = modelo.map((pts) => {
        const parte = pts.slice(0, Math.max(0, restam));
        restam -= pts.length;
        return parte;
      }).filter((parte) => parte.length);
      if (t < 1) { atualizar(); requestAnimationFrame(passo); } else concluir();
    });
  }
  $('[data-exemplo]', secao).addEventListener('click', mostrarExemplo);

  zerar();
  const aoVer = (alvo, opcoes, acao) => new IntersectionObserver((entradas, o) => {
    if (!entradas.some((e) => e.isIntersecting)) return;
    o.disconnect();
    acao();
  }, opcoes).observe(alvo);
  // Baixa os pesos perto da seção e mostra um exemplo uma única vez, se ninguém desenhou antes.
  aoVer(secao, { rootMargin: '600px' }, carregar);
  aoVer(tela, { threshold: 0.7 }, () => { if (!tracos.length) mostrarExemplo(); });
}

/* MEIU: abas verticais. Pelo teclado, a troca é imediata. */
function etapasMeiu() {
  const lista = $('[data-etapas]');
  const palco = $('[data-palco]');
  const abas = $$('[role="tab"]', lista);
  const abrir = (aba, teclado) => {
    palco.toggleAttribute('data-teclado', teclado);
    abas.forEach((a) => {
      const ativa = a === aba;
      a.setAttribute('aria-selected', String(ativa));
      a.tabIndex = ativa ? 0 : -1;
      document.getElementById(a.getAttribute('aria-controls')).toggleAttribute('data-ativa', ativa);
    });
  };
  lista.addEventListener('click', (e) => {
    const aba = e.target.closest('[role="tab"]');
    if (aba) abrir(aba, false);
  });
  lista.addEventListener('keydown', (e) => {
    const i = abas.indexOf(document.activeElement);
    const alvo = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key];
    if (alvo === undefined) return;
    e.preventDefault();
    const aba = abas.at(alvo % abas.length);
    aba.focus();
    abrir(aba, true);
  });
}

/* DevRoast: comparador e modo roast. */
function devRoast() {
  const comparador = $('[data-comparador]');
  const faixa = $('[data-faixa]');
  const cortar = () => comparador.style.setProperty('--corte', `${faixa.value}%`);
  faixa.value = 38;
  faixa.addEventListener('input', cortar);
  cortar();

  const fala = $('[data-fala]');
  const chave = $('[data-roast]');
  const falas = {
    false: fala.textContent,
    true: 'Parabéns, você criou um banco de dados público. Qualquer pessoa com uma aspa simples agora é administradora.',
  };
  let troca = 0;
  chave.addEventListener('click', () => {
    const ligado = chave.getAttribute('aria-checked') !== 'true';
    chave.setAttribute('aria-checked', String(ligado));
    fala.setAttribute('data-trocando', '');
    clearTimeout(troca);
    troca = setTimeout(() => {
      fala.textContent = falas[ligado];
      fala.removeAttribute('data-trocando');
    }, menosMovimento.matches ? 0 : 150);
  });
}

/* Destaca as tecnologias do projeto escolhido. */
function tecnologias() {
  const itens = $$('[data-tecnologias] li');
  const filtro = $('[data-filtro]');
  filtro.addEventListener('click', (e) => {
    const botao = e.target.closest('button');
    if (!botao) return;
    const ligar = botao.getAttribute('aria-pressed') !== 'true';
    $$('button', filtro).forEach((b) => b.setAttribute('aria-pressed', String(ligar && b === botao)));
    itens.forEach((li) => li.toggleAttribute('data-fora', ligar && !li.dataset.em.split(' ').includes(botao.value)));
  });
}

/* Copiar e-mail, com a confirmação do próprio Felipe. */
function copiarEmail() {
  const botao = $('[data-copiar]');
  const rotulo = $('[data-rotulo]', botao);
  const joinha = $('[data-joinha]');
  const aviso = $('[data-aviso]');
  let volta = 0;
  botao.addEventListener('click', async () => {
    clearTimeout(volta);
    try {
      await navigator.clipboard.writeText(botao.dataset.copiar);
      rotulo.textContent = aviso.textContent = 'E-mail copiado';
      joinha.setAttribute('data-visivel', '');
    } catch {
      rotulo.textContent = 'Não copiou';
      aviso.textContent = 'Não foi possível copiar. Selecione o endereço e copie.';
    }
    volta = setTimeout(() => {
      rotulo.textContent = 'Copiar e-mail';
      aviso.textContent = '';
      joinha.removeAttribute('data-visivel');
    }, 2600);
  });
}
