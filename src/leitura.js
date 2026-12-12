/* Da mão para a rede: prepara o desenho como no MNIST e devolve a leitura. */
import { lerPesos, prever } from './leopanet.js';
import { tracar } from './numero.js';

let pesos = null;
let carregando = null;
let rctx = null;

export function carregarRede() {
  carregando ??= fetch(`${import.meta.env.BASE_URL}assets/rede/leopanet.bin`)
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.arrayBuffer(); })
    .then((b) => { pesos = lerPesos(b); })
    .catch((erro) => { carregando = null; throw erro; });
  return carregando;
}

// O número cabe em 20×20 e o centro de massa vai para o meio do quadro de 28×28.
function reduzir(tracos) {
  rctx ??= Object.assign(document.createElement('canvas'), { width: 28, height: 28 }).getContext('2d', { willReadFrequently: true });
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

/** Lê o desenho agora; devolve null enquanto os pesos não chegaram. */
export function ler(tracos) {
  if (!pesos || !tracos.flat().length) return null;
  const pixels = reduzir(tracos);
  const leitura = prever(pixels, pesos);
  const escolha = leitura.probabilidades.indexOf(Math.max(...leitura.probabilidades));
  return { ...leitura, pixels, escolha, certeza: leitura.probabilidades[escolha] };
}

export function frase({ escolha, certeza }) {
  const pct = Math.min(99, Math.round(certeza * 100));
  if (certeza > 0.9) return `Li um ${escolha}, com ${pct}% de certeza.`;
  if (certeza > 0.55) return `Acho que é um ${escolha}, mas só com ${pct}% de certeza.`;
  return `Fiquei em dúvida. Meu melhor palpite é ${escolha}.`;
}
