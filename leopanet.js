/*
 * LeopaNet no navegador: a LeNet-5 treinada em PyTorch no repositório LeopaNet,
 * reescrita em JavaScript puro. Pesos em int8 (62 KB), 61.706 parâmetros.
 * Mesma arquitetura do notebook: conv 6 → pool → conv 16 → pool → conv 120 → 84 → 10.
 */
const FORMATOS = [[6, 1, 5, 5], [6], [16, 6, 5, 5], [16], [120, 16, 5, 5], [120], [84, 120], [84], [10, 84], [10]];
const MEDIA = 0.1307;
const DESVIO = 0.3081;

export function lerPesos(buffer) {
  let pos = 0;
  return FORMATOS.map((formato) => {
    const n = formato.reduce((a, b) => a * b, 1);
    if (formato.length === 1) {
      const bias = new Float32Array(buffer, pos, n);
      pos += n * 4;
      return bias;
    }
    const escala = new DataView(buffer).getFloat32(pos, true);
    const pesos = Float32Array.from(new Int8Array(buffer, pos + 4, n), (v) => v * escala);
    pos += 4 + n + ((4 - (n % 4)) % 4);
    return pesos;
  });
}

// Convolução 5×5 com ReLU. Entrada e saída em [canal][linha][coluna], achatadas.
function conv(x, canais, lado, pesos, bias) {
  const fim = lado - 4;
  const filtros = bias.length;
  const saida = new Float32Array(filtros * fim * fim);
  for (let f = 0; f < filtros; f++) {
    for (let i = 0; i < fim; i++) {
      for (let j = 0; j < fim; j++) {
        let soma = bias[f];
        for (let c = 0; c < canais; c++) {
          for (let a = 0; a < 5; a++) {
            const linhaX = (c * lado + i + a) * lado + j;
            const linhaP = ((f * canais + c) * 5 + a) * 5;
            for (let b = 0; b < 5; b++) soma += x[linhaX + b] * pesos[linhaP + b];
          }
        }
        saida[(f * fim + i) * fim + j] = soma > 0 ? soma : 0;
      }
    }
  }
  return saida;
}

function pool(x, canais, lado) {
  const m = lado / 2;
  const saida = new Float32Array(canais * m * m);
  for (let c = 0; c < canais; c++) {
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) {
        const p = (c * lado + i * 2) * lado + j * 2;
        saida[(c * m + i) * m + j] = Math.max(x[p], x[p + 1], x[p + lado], x[p + lado + 1]);
      }
    }
  }
  return saida;
}

function densa(x, pesos, bias, relu) {
  return Float32Array.from(bias, (b, i) => {
    let soma = b;
    for (let j = 0; j < x.length; j++) soma += x[j] * pesos[i * x.length + j];
    return relu && soma < 0 ? 0 : soma;
  });
}

/** Recebe 784 pixels (0 a 255) e devolve probabilidades e os mapas de ativação. */
export function prever(pixels, P) {
  const entrada = new Float32Array(32 * 32); // 28×28 com 2 de borda
  for (let i = 0; i < 28; i++) {
    for (let j = 0; j < 28; j++) entrada[(i + 2) * 32 + j + 2] = (pixels[i * 28 + j] / 255 - MEDIA) / DESVIO;
  }
  const mapas1 = pool(conv(entrada, 1, 32, P[0], P[1]), 6, 28);
  const mapas2 = pool(conv(mapas1, 6, 14, P[2], P[3]), 16, 10);
  const c5 = conv(mapas2, 16, 5, P[4], P[5]);
  const logits = densa(densa(c5, P[6], P[7], true), P[8], P[9], false);
  const maior = Math.max(...logits);
  const exp = Array.from(logits, (v) => Math.exp(v - maior));
  const total = exp.reduce((a, b) => a + b, 0);
  return { logits, probabilidades: exp.map((v) => v / total), mapas1, mapas2 };
}
