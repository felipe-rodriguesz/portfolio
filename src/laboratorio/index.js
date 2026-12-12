/*
 * Laboratório: o número desenhado vira fundo, forma, textura ou som.
 * Código próprio. Os ajustes de cada categoria ficam guardados enquanto a página está aberta.
 */
import { $, $$, aoVer, areaDeDesenho, menosMovimento, umaVez } from '../util.js';
import { marcador, transformarTexto, trocarTexto } from '../transicoes.js';
import { setasDoTeclado } from '../secoes.js';
import { campoDeDistancia, normalizar, numero, tracar } from '../numero.js';
import { carregarRede, ler } from '../leitura.js';
import { vigiarRitmo } from '../ritmo.js';
import { criarMotor } from './motor.js';
import { criarSom } from './som.js';
import { melodia } from './melodia.js';
import { faixa } from './faixa.js';

const CATEGORIAS = {
  fundo: { legenda: 'Movimento', estilos: ['Ondas', 'Dobras', 'Malha'], faixas: ['Densidade', 'Distorção', 'Velocidade'], valores: [0.42, 0.35, 0.4], cor: 0 },
  forma: { legenda: 'Material', estilos: ['Cromo', 'Pérola', 'Borracha'], faixas: ['Espessura', 'Maciez', 'Giro'], valores: [0.4, 0.6, 0.4], cor: 0 },
  textura: { legenda: 'Padrão', estilos: ['Carimbo', 'Linhas', 'Pixels'], faixas: ['Tamanho', 'Contraste', 'Agitação'], valores: [0.34, 0.66, 0.35], cor: 3 },
  som: { legenda: 'Timbre', estilos: ['Da rede', 'Cristal', 'Baixo'], faixas: ['Andamento', 'Tom', 'Eco'], valores: [0.45, 0.45, 0.4], cor: 2 },
};
const CORES = [
  ['Violeta', ['#170b3f', '#5a2bf2', '#9bf5dc']],
  ['Verde', ['#0f3325', '#17803b', '#dcefe2']],
  ['Vermelho', ['#0c0d0c', '#b3261e', '#ffb0a8']],
  ['Limão', ['#14150d', '#6f8a14', '#dcff6e']],
  ['Lilás', ['#f3f0fd', '#b6a0f7', '#3a14bd']],
];

export function laboratorio() {
  const secao = $('#laboratorio');
  umaVez(secao, () => montar(secao), { rootMargin: '600px' });
}

function montar(secao) {
  const palco = $('[data-lab-palco]', secao);
  const aviso = $('[data-lab-aviso]', secao);
  const lousa = $('[data-lab-lousa]', secao);
  const leitura = $('[data-lab-leitura]', secao);
  const barra = $('[data-lab-categorias]', secao);
  const abas = $$('[role="tab"]', barra);
  const painel = $('#lab-painel');
  const principal = $('[data-lab-principal]', secao);
  const rotulo = $('[data-lab-rotulo]', secao);

  const estado = Object.fromEntries(Object.entries(CATEGORIAS).map(([k, c]) => [k, { estilo: 0, cor: c.cor, valores: [...c.valores] }]));
  let atual = 'fundo';
  let motor = null;
  try { motor = criarMotor(palco); } catch (erro) { console.error(erro); }
  if (!motor) {
    aviso.textContent = 'Este navegador não liberou os gráficos 3D. A categoria Som continua funcionando.';
    aviso.hidden = false;
  }

  /* Quadro a quadro */
  let visivel = false;
  let quadro = 0;
  let antes = 0;
  let t = 4;
  const giro = [-0.5, 0.12];
  let impulso = 0;
  let balanco = -0.7;
  let segurando = false;
  const cursor = [0, 0, 0];
  let forca = 0;
  let tocadas = [];

  const desenhar = (agora) => {
    const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016);
    antes = agora;
    const e = estado[atual];
    if (!menosMovimento.matches) {
      t += dt * (atual === 'fundo' ? e.valores[2] * 2.4 : atual === 'textura' ? 1 : 0.6);
      if (atual === 'forma' && !segurando) {
        impulso *= Math.exp(-dt * 2.2);
        // Balança de frente para quem vê, para o número nunca parar espelhado.
        balanco += dt * e.valores[2] * 2.6;
        const alvo = Math.sin(balanco) * 0.8 + Math.round(giro[0] / (2 * Math.PI)) * 2 * Math.PI;
        giro[0] += dt * impulso + (alvo - giro[0]) * dt * 1.6 * Math.exp(-Math.abs(impulso));
        giro[1] += (Math.sin(t * 0.9) * 0.16 - giro[1]) * dt * 1.2;
      }
    }
    cursor[2] += (forca - cursor[2]) * Math.min(1, dt * 7);
    tocadas = tocadas.filter((n) => agora - n.em < 2500);
    return motor.desenhar({
      modo: atual, estilo: e.estilo, cores: CORES[e.cor][1], valores: e.valores, t, giro, cursor,
      notas: tocadas.map((n) => [n.x - 0.5, 0.5 - n.y, (agora - n.em) / 1000, n.semitons / 21]),
    });
  };
  const passo = (agora) => {
    quadro = 0;
    const pronto = desenhar(agora);
    const sozinho = !pronto || !menosMovimento.matches || segurando || tocadas.length || Math.abs(forca - cursor[2]) > 0.01;
    if (visivel && sozinho) pedir();
  };
  function pedir() { if (motor && !quadro) quadro = requestAnimationFrame(passo); }
  let fator = 1;
  function medir() {
    const maximo = atual === 'forma' ? 1.5 : 2;
    const escala = Math.min(devicePixelRatio || 1, maximo) * fator;
    const [w, h] = [Math.round(palco.clientWidth * escala), Math.round(palco.clientHeight * escala)];
    if (w && h && (w !== palco.width || h !== palco.height)) { palco.width = w; palco.height = h; }
    pedir();
  }
  new ResizeObserver(medir).observe(palco);
  if (motor && !menosMovimento.matches) vigiarRitmo(palco, (novo) => { fator = novo; medir(); });

  /* Som */
  const som = criarSom({ aoTocar: (nota) => { tocadas.push({ ...nota, em: performance.now() }); pedir(); } });
  const ajustarSom = () => {
    const { estilo, valores } = estado.som;
    som.ajustar({ timbre: estilo, andamento: valores[0], tom: valores[1], eco: valores[2], certezas: numero.probabilidades });
  };
  const rotular = () => transformarTexto(rotulo, atual === 'som' ? (som.tocando ? 'Parar' : 'Tocar') : 'Baixar imagem');
  const silenciar = () => { if (som.tocando) { som.parar(); rotular(); } };
  aoVer(secao, (v) => { visivel = v; if (v) pedir(); else silenciar(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) silenciar(); });

  /* O número */
  const receberNumero = () => {
    const tracos = normalizar(numero.tracos);
    motor?.definirCampo(campoDeDistancia(tracos, motor.lado));
    som.definirNotas(melodia(tracos));
    ajustarSom();
    pedir();
  };
  const ctx = lousa.getContext('2d');
  let rascunho = null;
  const pintarLousa = () => {
    const L = lousa.width;
    ctx.clearRect(0, 0, L, L);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = L * 0.085;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    (rascunho ?? normalizar(numero.tracos)).forEach((traco) => tracar(ctx, traco, L));
  };
  let espera = 0;
  const publicar = () => {
    if (!rascunho) return;
    const lida = ler(rascunho);
    numero.definir({ tracos: rascunho, probabilidades: lida?.probabilidades });
    if (lida) trocarTexto(leitura, lida.certeza > 0.55 ? `A rede leu um ${lida.escolha}.` : 'A rede ficou em dúvida.');
  };
  areaDeDesenho(lousa, {
    comecar(p) {
      clearTimeout(espera);
      rascunho ??= [];
      rascunho.push([p]);
      pintarLousa();
    },
    mover(pontos) { rascunho?.at(-1)?.push(...pontos); pintarLousa(); },
    soltar() {
      carregarRede().then(publicar, publicar);
      // Um 4 ou um 5 tem dois traços: espera um pouco antes de considerar o desenho pronto.
      espera = setTimeout(() => { rascunho = null; pintarLousa(); }, 1400);
    },
  });
  const descrever = () => {
    const p = numero.probabilidades;
    const lido = p.indexOf(Math.max(...p));
    return numero.daPessoa ? `A rede leu um ${lido}.` : `Este ${lido} é um exemplo.`;
  };
  numero.addEventListener('mudou', () => {
    receberNumero();
    if (rascunho) return;
    pintarLousa();
    trocarTexto(leitura, descrever());
  });

  /* Controles */
  const opcoes = (caixa, nome, itens, escolhida, aoEscolher) => {
    caixa.replaceChildren(...itens.map((item, i) => {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'radio', name: nome, value: String(i), checked: i === escolhida });
      input.addEventListener('change', () => aoEscolher(i));
      const texto = document.createElement('span');
      texto.textContent = item.nome;
      if (item.cores) {
        const [a, b, c] = item.cores;
        label.style.setProperty('--amostra', `linear-gradient(90deg, ${a} 33.3%, ${b} 33.3% 66.6%, ${c} 66.6%)`);
        label.title = item.nome;
        texto.className = 'so-leitor';
      }
      label.append(input, texto);
      return label;
    }));
  };
  const mudou = () => { if (atual === 'som') ajustarSom(); pedir(); };

  function pintarControles() {
    const c = CATEGORIAS[atual];
    const e = estado[atual];
    $('[data-lab-legenda]', secao).textContent = c.legenda;
    opcoes($('[data-lab-estilos]', secao), 'lab-estilo', c.estilos.map((nome) => ({ nome })), e.estilo, (i) => { e.estilo = i; mudou(); });
    opcoes($('[data-lab-cores]', secao), 'lab-cor', CORES.map(([nome, cores]) => ({ nome, cores })), e.cor, (i) => { e.cor = i; mudou(); });
    $('[data-lab-faixas]', secao).replaceChildren(...c.faixas.map((nome, i) => {
      const label = document.createElement('label');
      const texto = document.createElement('span');
      texto.textContent = nome;
      const input = Object.assign(document.createElement('input'), { type: 'range', min: '0', max: '100', value: String(Math.round(e.valores[i] * 100)) });
      const encher = () => input.style.setProperty('--cheio', `${input.value}%`);
      input.addEventListener('input', () => { e.valores[i] = input.value / 100; encher(); mudou(); });
      encher();
      label.append(texto, input);
      return label;
    }));
    rotular();
  }

  const mover = marcador(barra, $('.t-tabs-pill', barra), () => abas.find((a) => a.getAttribute('aria-selected') === 'true'));
  const abrir = (aba) => {
    if (aba.value === atual) return;
    silenciar();
    atual = aba.value;
    abas.forEach((a) => {
      a.setAttribute('aria-selected', String(a === aba));
      a.tabIndex = a === aba ? 0 : -1;
    });
    painel.setAttribute('aria-labelledby', aba.id);
    secao.dataset.categoria = atual;
    mover();
    pintarControles();
    medir();
  };
  abas.forEach((a) => a.addEventListener('click', () => abrir(a)));
  setasDoTeclado(barra, abas, abrir);

  $('[data-lab-sortear]', secao).addEventListener('click', () => {
    const e = estado[atual];
    const outro = (n, usado) => (usado + 1 + Math.floor(Math.random() * (n - 1))) % n;
    e.estilo = outro(3, e.estilo);
    e.cor = outro(CORES.length, e.cor);
    e.valores = e.valores.map(() => 0.12 + Math.random() * 0.76);
    pintarControles();
    mudou();
  });

  principal.addEventListener('click', async () => {
    if (atual === 'som') {
      if (som.tocando) som.parar(); else await som.tocar();
      rotular();
      return;
    }
    if (!motor) return;
    const categoria = atual;
    if (!desenhar(performance.now())) return; // a imagem só existe no mesmo quadro em que é desenhada
    palco.toBlob((blob) => {
      if (!blob) return;
      const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `laboratorio-${categoria}.png` });
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      transformarTexto(rotulo, 'Imagem baixada');
      setTimeout(rotular, 1800);
    }, 'image/png');
  });

  /* Mão no palco */
  let ultimo = null;
  palco.addEventListener('pointermove', (e) => {
    const r = palco.getBoundingClientRect();
    cursor[0] = (e.clientX - r.left - r.width / 2) / r.height;
    cursor[1] = -(e.clientY - r.top - r.height / 2) / r.height;
    forca = 1;
    if (segurando && ultimo) {
      const dx = e.clientX - ultimo[0];
      giro[0] += dx * 0.008;
      giro[1] = Math.max(-0.9, Math.min(0.9, giro[1] + (e.clientY - ultimo[1]) * 0.006));
      impulso = impulso * 0.6 + dx * 0.2;
      ultimo = [e.clientX, e.clientY];
    }
    pedir();
  });
  palco.addEventListener('pointerdown', (e) => {
    if (atual !== 'forma') return;
    segurando = true;
    impulso = 0;
    ultimo = [e.clientX, e.clientY];
    palco.setPointerCapture(e.pointerId);
  });
  const largar = () => { segurando = false; ultimo = null; };
  palco.addEventListener('pointerup', largar);
  palco.addEventListener('pointercancel', () => { largar(); forca = 0; });
  palco.addEventListener('pointerleave', () => { forca = 0; pedir(); });

  // A foto do topo já foi baixada. O bitmap é decodificado fora da linha principal.
  const retrato = $('.retrato img');
  const fotoPronta = retrato.decode()
    .then(() => createImageBitmap(retrato, { premultiplyAlpha: 'premultiply' }).catch(() => retrato))
    .then((foto) => { motor?.definirFoto(foto); pedir(); })
    .catch(() => {});

  /* Uma versão escolhida na faixa abre no palco, com os controles já ajustados */
  faixa($('[data-lab-versoes]', secao), {
    motor,
    fotoPronta,
    cores: CORES,
    estilos: Object.fromEntries(Object.entries(CATEGORIAS).map(([k, c]) => [k, c.estilos])),
    aoEscolher: (v) => {
      estado[v.categoria] = { estilo: v.estilo, cor: v.cor, valores: [...v.valores] };
      t = v.t;
      giro.splice(0, 2, ...v.giro);
      const aba = abas.find((a) => a.value === v.categoria);
      if (atual === v.categoria) { pintarControles(); pedir(); } else abrir(aba);
      aba.focus({ preventScroll: true });
      barra.scrollIntoView({ block: 'start' });
    },
  });

  secao.dataset.categoria = atual;
  leitura.textContent = descrever();
  receberNumero();
  pintarLousa();
  pintarControles();
  mover(false);
  medir();
}
