import { $, $$, areaDeDesenho, menosMovimento, umaVez } from './util.js';
import { exemplos, numero, tracar } from './numero.js';
import { carregarRede, frase, ler } from './leitura.js';

/* Desenho → 28×28 → previsão, a cada quadro. */
export function redeNeural() {
  const secao = $('.rede');
  const caixa = $('[data-lousa]', secao);
  const tela = $('#lousa');
  const ctx = tela.getContext('2d');
  const digitos = $$('[data-digitos] li', secao);
  const leitura = $('[data-leitura]', secao);
  const limpar = $('[data-limpar]', secao);
  const mapas = Object.fromEntries($$('[data-mapa]', secao).map((c) => [c.dataset.mapa, c.getContext('2d')]));
  const textoInicial = leitura.textContent;
  const LADO = tela.width;

  let tracos = [];
  let ultima = null;
  let quadro = 0;
  let proximoExemplo = 0;
  let exemploAtual = null; // objeto do exemplo na tela; null quando o desenho é da pessoa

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

  function desenharAgora() {
    ctx.clearRect(0, 0, LADO, LADO);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = LADO * 0.07;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    tracos.forEach((t) => tracar(ctx, t, LADO));
    const lida = ler(tracos);
    if (!lida) return;
    ultima = lida;
    pintarMapas(lida.pixels, lida.mapas1, lida.mapas2);
    digitos.forEach((li, i) => {
      const p = lida.probabilidades[i];
      li.style.fontVariationSettings = `'wght' ${Math.round(140 + 760 * p)}, 'wdth' ${Math.round(70 + 50 * p)}`;
      li.toggleAttribute('data-escolha', i === lida.escolha);
    });
  }
  function atualizar() {
    quadro ||= requestAnimationFrame(() => { quadro = 0; desenharAgora(); });
  }
  // O texto só muda quando o traço termina, para não atropelar leitores de tela.
  function concluir() {
    cancelAnimationFrame(quadro);
    quadro = 0;
    desenharAgora();
    if (ultima) leitura.textContent = frase(ultima);
    // Um exemplo não substitui o desenho que a pessoa já fez no laboratório.
    if (!exemploAtual || !numero.daPessoa) numero.definir({ tracos, probabilidades: ultima?.probabilidades, daPessoa: !exemploAtual });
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
  const carregar = () => carregarRede().then(
    () => { if (tracos.length && !ultima) concluir(); },
    () => { leitura.textContent = 'A rede não carregou. Verifique a conexão e desenhe de novo.'; },
  );

  areaDeDesenho(tela, {
    comecar(p) {
      if (exemploAtual) zerar(); // o primeiro traço da pessoa substitui o exemplo
      marcarUso();
      carregar();
      tracos.push([p]);
      atualizar();
    },
    mover(pontos) { tracos.at(-1)?.push(...pontos); atualizar(); },
    soltar: concluir,
  });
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
  // Baixa os pesos perto da seção e mostra um exemplo uma única vez, se ninguém desenhou antes.
  umaVez(secao, carregar, { rootMargin: '600px' });
  umaVez(tela, () => { if (!tracos.length) mostrarExemplo(); }, { threshold: 0.7 });
}
