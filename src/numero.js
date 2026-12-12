/*
 * O número desenhado, compartilhado entre a rede neural e o laboratório.
 * Um desenho é uma lista de traços; cada traço é uma lista de pontos [x, y], de 0 a 1.
 */

const { PI } = Math;
const passos = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const reta = ([ax, ay], [bx, by], n = 12) => passos(n, (t) => [ax + (bx - ax) * t, ay + (by - ay) * t]);
const arco = (cx, cy, rx, ry, de, ate) => passos(22, (t) => [cx + rx * Math.cos(de + (ate - de) * t), cy + ry * Math.sin(de + (ate - de) * t)]);

// Letra de mão dos exemplos: 3, 7, 2 e 4.
export const exemplos = [
  [[...arco(0.49, 0.35, 0.17, 0.15, -PI * 0.85, PI * 0.5), ...arco(0.49, 0.66, 0.2, 0.17, -PI * 0.5, PI * 0.85)]],
  [[...reta([0.3, 0.24], [0.7, 0.24]), ...reta([0.7, 0.24], [0.43, 0.82], 16)]],
  [[...arco(0.5, 0.36, 0.18, 0.15, -PI * 0.95, PI * 0.15), ...reta([0.66, 0.43], [0.3, 0.8], 14), ...reta([0.3, 0.8], [0.73, 0.79])]],
  [[...reta([0.4, 0.2], [0.29, 0.56]), ...reta([0.29, 0.56], [0.74, 0.55])], reta([0.62, 0.28], [0.58, 0.84], 16)],
];

class Numero extends EventTarget {
  tracos = exemplos[0];
  probabilidades = [0, 0, 0, 1, 0, 0, 0, 0, 0, 0];
  daPessoa = false;

  definir({ tracos, probabilidades, daPessoa = true }) {
    if (!tracos.flat().length) return;
    this.tracos = tracos.map((t) => t.slice());
    if (probabilidades) this.probabilidades = [...probabilidades];
    this.daPessoa = daPessoa;
    this.dispatchEvent(new Event('mudou'));
  }
}
export const numero = new Numero();

/** Centraliza o desenho e faz o lado maior ocupar `ocupa` do quadro. */
export function normalizar(tracos, ocupa = 0.62) {
  const todos = tracos.flat();
  if (!todos.length) return [];
  const xs = todos.map((p) => p[0]);
  const ys = todos.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const escala = ocupa / Math.max(x1 - x0, y1 - y0, 0.12);
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  return tracos.filter((t) => t.length).map((t) => t.map(([x, y]) => [0.5 + (x - cx) * escala, 0.5 + (y - cy) * escala]));
}

/** Distância de cada ponto do quadro até a borda do traço: negativa dentro, positiva fora. */
export function campoDeDistancia(tracos, lado, raio = 0.058) {
  const campo = new Float32Array(lado * lado).fill(1);
  const segmentos = []; // achatados, cinco números por segmento: é o laço mais pesado do laboratório
  for (const traco of tracos) {
    let [ax, ay] = traco[0];
    if (traco.length === 1) segmentos.push(ax, ay, 0, 0, 0);
    for (let i = 1; i < traco.length; i++) {
      const [bx, by] = traco[i];
      const [dx, dy] = [bx - ax, by - ay];
      // Pontos quase iguais não mudam a forma e só custam tempo.
      if (dx * dx + dy * dy < 1e-5 && i < traco.length - 1) continue;
      segmentos.push(ax, ay, dx, dy, dx * dx + dy * dy);
      [ax, ay] = [bx, by];
    }
  }
  if (!segmentos.length) return campo;
  const s = Float64Array.from(segmentos);
  for (let j = 0; j < lado; j++) {
    for (let i = 0; i < lado; i++) {
      const x = (i + 0.5) / lado;
      const y = (j + 0.5) / lado;
      let menor = Infinity;
      for (let n = 0; n < s.length; n += 5) {
        const px = x - s[n];
        const py = y - s[n + 1];
        const dx = s[n + 2];
        const dy = s[n + 3];
        const q = s[n + 4];
        const t = q ? Math.min(1, Math.max(0, (px * dx + py * dy) / q)) : 0;
        const ex = px - dx * t;
        const ey = py - dy * t;
        const d = ex * ex + ey * ey;
        if (d < menor) menor = d;
      }
      campo[j * lado + i] = Math.sqrt(menor) - raio;
    }
  }
  return campo;
}

/** Desenha um traço com curvas suaves entre os pontos. */
export function tracar(c, pontos, escala, dx = 0, dy = 0) {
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
