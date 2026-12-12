/*
 * Um desenho vira melodia: a caneta percorre o número em passos iguais.
 * A altura do ponto escolhe a nota e a posição horizontal, o lado do som.
 */
const PENTATONICA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

export function melodia(tracos, passos = 16) {
  const trechos = [];
  let total = 0;
  for (const traco of tracos) {
    for (let i = 1; i < traco.length; i++) {
      const [a, b] = [traco[i - 1], traco[i]];
      const tamanho = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!tamanho) continue;
      trechos.push({ a, b, tamanho, inicio: total });
      total += tamanho;
    }
  }
  if (!trechos.length) {
    const ponto = tracos.flat()[0];
    return ponto ? [nota(ponto)] : [];
  }
  let k = 0;
  return Array.from({ length: passos }, (_, i) => {
    const alvo = (total * i) / (passos - 1);
    while (k < trechos.length - 1 && alvo > trechos[k].inicio + trechos[k].tamanho) k++;
    const { a, b, tamanho, inicio } = trechos[k];
    const t = Math.min(1, Math.max(0, (alvo - inicio) / tamanho));
    return nota([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  });
}

function nota([x, y]) {
  const alto = Math.min(1, Math.max(0, (0.85 - y) / 0.7));
  return { x, y, semitons: PENTATONICA[Math.round(alto * (PENTATONICA.length - 1))], lado: Math.min(1, Math.max(-1, (x - 0.5) * 2.4)) };
}
