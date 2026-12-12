/*
 * Capas da galeria: cada uma mostra, em miniatura, o que o projeto faz.
 * Recebem (contexto, largura, altura) e devolvem desenhar(tempo em segundos).
 */
const { PI, sin, cos, floor, min, max, abs } = Math;
const acaso = (n) => { const v = sin(n * 127.1) * 43758.5453; return v - floor(v); };
const suave = (t) => { const x = min(1, max(0, t)); return x * x * (3 - 2 * x); };
const TINTA = '#170b3f';
const limpar = (c, w, h, cor) => { c.globalAlpha = 1; c.fillStyle = cor; c.fillRect(0, 0, w, h); };

export const CAPAS = {
  /* InvestPlan: um orçamento se redistribui entre categorias, sempre somando 100%. */
  orcamento(c, w, h) {
    const cores = ['#5a2bf2', '#9bf5dc', '#ff6b61', '#dcff6e', '#170b3f'];
    const planos = [[34, 26, 18, 14, 8], [20, 18, 12, 32, 18], [44, 10, 22, 8, 16], [16, 34, 10, 14, 26]];
    return (t) => {
      limpar(c, w, h, TINTA);
      const linhas = 7;
      for (let l = 0; l < linhas; l++) {
        const tempo = t * 0.35 - l * 0.09;
        const n = floor(tempo);
        const k = suave((tempo - n) * 2.2);
        const a = planos[((n % 4) + 4) % 4];
        const b = planos[(((n + 1) % 4) + 4) % 4];
        let x = 0;
        a.forEach((v, i) => {
          const parte = ((v + (b[i] - v) * k) / 100) * w;
          c.fillStyle = cores[i];
          c.fillRect(x, (l * h) / linhas, Math.ceil(parte) + 1, h / linhas + 1);
          x += parte;
        });
      }
    };
  },

  /* Monitor de preços: o preço anda em degraus; quando cai abaixo do alvo, o alerta dispara. */
  precos(c, w, h) {
    const preco = (n) => 0.5 + 0.2 * sin(n * 0.7) + 0.17 * sin(n * 1.9 + 1) + 0.1 * (acaso(n) - 0.5);
    const alvo = 0.3;
    return (t) => {
      limpar(c, w, h, '#9bf5dc');
      const passo = w / 13;
      const rolagem = t * 1.3;
      const base = floor(rolagem);
      const y = (v) => h * (0.92 - v * 0.95);
      c.fillStyle = TINTA;
      for (let x = 0; x < w; x += 24) c.fillRect(x, y(alvo) - 2, 12, 4);
      for (let i = -1; i < 14; i++) {
        const v = preco(base + i);
        const x = (i - (rolagem - base)) * passo;
        const caiu = v < alvo;
        c.fillStyle = caiu ? '#5a2bf2' : TINTA;
        c.fillRect(x, y(v), passo + 1, caiu ? h - y(v) : 14);
        const seguinte = preco(base + i + 1);
        c.fillStyle = TINTA;
        if (seguinte >= alvo && !caiu) c.fillRect(x + passo - 7, min(y(v), y(seguinte)), 14, abs(y(v) - y(seguinte)) + 14);
      }
    };
  },

  /* Tasks API: pedidos saem de um lado, batem no servidor e voltam como resposta. */
  api(c, w, h) {
    const linhas = 9;
    return (t) => {
      limpar(c, w, h, '#5a2bf2');
      const meio = w * 0.72;
      c.fillStyle = TINTA;
      c.fillRect(meio, 0, w - meio, h);
      for (let l = 0; l < linhas; l++) {
        const y = ((l + 0.5) * h) / linhas;
        const ciclo = t * (0.32 + acaso(l + 3) * 0.3) + acaso(l) * 4;
        const f = ciclo - floor(ciclo);
        const tamanho = 46 + acaso(floor(ciclo) + l * 9) * 90;
        const ida = f < 0.5;
        const k = suave(ida ? f * 2 : (f - 0.5) * 2);
        const x = ida ? -tamanho + (meio + tamanho) * k : meio - (meio + tamanho) * k;
        c.save();
        c.beginPath();
        c.rect(0, 0, meio, h);
        c.clip();
        c.fillStyle = ida ? '#f3f0fd' : '#9bf5dc';
        c.fillRect(x, y - 7, tamanho, 14);
        c.restore();
        const brilho = max(0, 1 - abs(f - 0.5) * 9);
        c.globalAlpha = 0.16 + brilho * 0.84;
        c.fillStyle = '#9bf5dc';
        c.fillRect(meio + 26, y - 7, w - meio - 52, 14);
        c.globalAlpha = 1;
      }
    };
  },

  /* SistemaPagamentos: reservas ocupam a agenda sem nunca se sobrepor. */
  reservas(c, w, h) {
    const cores = ['#5a2bf2', '#170b3f', '#ff6b61'];
    const blocos = [[0, 0, 3], [0, 4, 2], [1, 1, 4], [1, 6, 1], [2, 0, 2], [2, 3, 3], [3, 1, 2], [3, 4, 3], [4, 0, 4], [4, 5, 2]];
    return (t) => {
      limpar(c, w, h, '#dcff6e');
      const m = 24;
      const cw = (w - 2 * m) / 7;
      const ch = (h - 2 * m) / 5;
      c.fillStyle = '#c3e64f';
      for (let l = 0; l < 5; l++) for (let d = 0; d < 7; d++) c.fillRect(m + d * cw + 3, m + l * ch + 3, cw - 6, ch - 6);
      const ciclo = (t * 0.16) % 1;
      blocos.forEach(([l, d, n], i) => {
        const k = suave((ciclo * 1.5 - i * 0.07) * 8) * (1 - suave((ciclo - 0.86 - i * 0.004) * 12));
        if (k <= 0) return;
        c.fillStyle = cores[i % 3];
        c.fillRect(m + d * cw + 3, m + l * ch + 3, (n * cw - 6) * k, ch - 6);
      });
    };
  },

  /* Compilador GYH: o texto vira árvore e a árvore vira código em C. */
  compilador(c, w, h) {
    const nos = [[0.5, 0.16, -1], [0.26, 0.42, 0], [0.74, 0.42, 0], [0.13, 0.72, 1], [0.38, 0.72, 1], [0.62, 0.72, 2], [0.87, 0.72, 2]];
    return (t) => {
      limpar(c, w, h, '#d9ccff');
      const fase = (t * 0.2) % 1;
      const junta = suave(fase * 4) * (1 - suave((fase - 0.72) * 5));
      const codigo = suave((fase - 0.72) * 5) * (1 - suave((fase - 0.95) * 20));
      const texto = 1 - junta - codigo > 0 ? max(0, 1 - max(junta, codigo)) : 0;
      const pos = nos.map(([x, y], i) => {
        const linear = [0.1 + i * 0.133, 0.5];
        const bloco = [0.2 + (i % 3) * 0.07, 0.16 + i * 0.115];
        const q = codigo > 0 ? [x + (bloco[0] - x) * codigo, y + (bloco[1] - y) * codigo] : [linear[0] + (x - linear[0]) * junta, linear[1] + (y - linear[1]) * junta];
        return [q[0] * w, q[1] * h];
      });
      c.strokeStyle = '#9a7ff0';
      c.lineWidth = 6;
      c.globalAlpha = codigo > 0 ? 1 - codigo : junta;
      nos.forEach(([, , pai], i) => {
        if (pai < 0) return;
        c.beginPath();
        c.moveTo(...pos[pai]);
        c.lineTo(...pos[i]);
        c.stroke();
      });
      c.globalAlpha = 1;
      pos.forEach(([x, y], i) => {
        const lado = 46 - texto * 6;
        const comprido = codigo * (60 + acaso(i + 2) * 170);
        c.fillStyle = i % 3 === 0 ? '#5a2bf2' : i % 3 === 1 ? TINTA : '#ff6b61';
        c.fillRect(x - lado / 2, y - (lado / 2) * (1 - codigo * 0.55), lado + comprido, lado * (1 - codigo * 0.55));
      });
    };
  },

  /* Simulador MIPS: 16 registradores de 32 bits, um escrito a cada instrução. */
  registradores(c, w, h) {
    const regs = Array.from({ length: 16 }, (_, i) => floor(acaso(i + 1) * 2 ** 32) >>> 0);
    const quando = new Array(16).fill(-9);
    let ultima = -1;
    return (t) => {
      const n = floor(t * 3.2);
      if (n !== ultima) {
        ultima = n;
        const rd = floor(acaso(n * 1.7) * 16);
        const [a, b] = [regs[floor(acaso(n * 2.3) * 16)], regs[floor(acaso(n * 3.1) * 16)]];
        const op = n % 4;
        regs[rd] = (op === 0 ? a + b : op === 1 ? a ^ b : op === 2 ? (a << 1) | (b & 1) : a - b) >>> 0;
        quando[rd] = t;
      }
      limpar(c, w, h, '#0c0d0c');
      const cw = w / 32;
      const ch = h / 16;
      for (let r = 0; r < 16; r++) {
        const novo = max(0, 1 - (t - quando[r]) * 1.6);
        if (novo) { c.globalAlpha = novo * 0.35; c.fillStyle = '#10b981'; c.fillRect(0, r * ch, w, ch); c.globalAlpha = 1; }
        for (let b = 0; b < 32; b++) {
          const um = (regs[r] >>> (31 - b)) & 1;
          c.fillStyle = um ? (novo > 0.05 ? '#f2f5f2' : '#10b981') : '#1f2a25';
          c.fillRect(b * cw + 2.5, r * ch + 4, cw - 5, ch - 8);
        }
      }
    };
  },

  /* Comunicação óptica: bits saem de um Arduino como luz e chegam no outro. */
  luz(c, w, h) {
    const bit = (n) => (acaso(n * 1.31) > 0.45 ? 1 : 0);
    return (t) => {
      limpar(c, w, h, TINTA);
      const [x0, x1, y] = [w * 0.17, w * 0.83, h * 0.36];
      const ritmo = t * 2.4;
      const agora = bit(floor(ritmo));
      const chega = bit(floor(ritmo - 2));
      const largura = (x1 - x0) / 5;
      for (let i = 0; i < 7; i++) {
        const n = floor(ritmo) - i;
        if (!bit(n)) continue;
        const a = x0 + (ritmo - n - 1) * largura;
        const de = max(x0 + 40, a);
        const ate = min(x1 - 40, a + largura + 1);
        if (ate <= de) continue;
        c.fillStyle = '#dcff6e';
        c.beginPath();
        const abre = (x) => 10 + ((x - x0) / (x1 - x0)) * 14;
        c.moveTo(de, y - abre(de)); c.lineTo(ate, y - abre(ate)); c.lineTo(ate, y + abre(ate)); c.lineTo(de, y + abre(de));
        c.fill();
      }
      [[x0, agora], [x1, chega]].forEach(([x, aceso]) => {
        c.fillStyle = aceso ? '#dcff6e' : '#5a2bf2';
        c.beginPath();
        c.arc(x, y, 46, 0, 2 * PI);
        c.fill();
      });
      c.strokeStyle = '#9bf5dc';
      c.lineWidth = 8;
      c.lineJoin = 'miter';
      c.beginPath();
      const passo = w / 12;
      for (let i = -1; i < 14; i++) {
        const n = floor(ritmo) - 12 + i;
        const x = (i - (ritmo - floor(ritmo))) * passo;
        const yy = h * (bit(n) ? 0.72 : 0.88);
        c.lineTo(x, yy);
        c.lineTo(x + passo, yy);
      }
      c.stroke();
    };
  },

  /* Simulação térmica 2D: equação do calor em diferenças finitas, com três núcleos ligando e desligando. */
  calor(c, w, h) {
    const [nx, ny] = [40, 30];
    let u = new Float32Array(nx * ny);
    let v = new Float32Array(nx * ny);
    const nucleos = [[10, 9, 5, 5, 0], [24, 7, 8, 5, 2.1], [17, 19, 9, 4, 4.2]];
    const escala = [[23, 11, 63], [90, 43, 242], [255, 107, 97], [220, 255, 110], [243, 240, 253]];
    // Degraus: cada faixa é uma isoterma. As 16 cores ficam prontas, em RGBA.
    const cores = new Uint32Array(Array.from({ length: 16 }, (_, n) => {
      const i = floor(n / 4);
      const [r, g, b] = escala[i].map((a, q) => floor(a + ((escala[i + 1][q] - a) * (n % 4)) / 4));
      return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    }));
    const mapa = Object.assign(document.createElement('canvas'), { width: nx, height: ny });
    const mc = mapa.getContext('2d', { willReadFrequently: true });
    const imagem = mc.createImageData(nx, ny);
    const pixels = new Uint32Array(imagem.data.buffer);
    const simular = (t) => {
      nucleos.forEach(([x, y, lx, ly, fase]) => {
        const potencia = max(0, 0.35 + 0.65 * sin(t * 0.8 + fase)) * 0.075;
        for (let j = y; j < y + ly; j++) for (let i = x; i < x + lx; i++) u[j * nx + i] += potencia;
      });
      for (let j = 0; j < ny; j++) {
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i;
          const viz = (i ? u[k - 1] : u[k]) + (i < nx - 1 ? u[k + 1] : u[k]) + (j ? u[k - nx] : u[k]) + (j < ny - 1 ? u[k + nx] : u[k]);
          v[k] = (u[k] + 0.22 * (viz - 4 * u[k])) * 0.978;
        }
      }
      [u, v] = [v, u];
    };
    for (let i = 0; i < 160; i++) simular(i * 0.03);
    let feito = null;
    return (t) => {
      // 120 passos por segundo, qualquer que seja o ritmo da tela.
      const passos = feito === null ? 2 : min(16, Math.round((t - feito) * 120));
      feito = t;
      for (let i = 0; i < passos; i++) simular(t);
      for (let k = 0; k < pixels.length; k++) pixels[k] = cores[floor(min(0.999, max(0, u[k] * 0.62)) * 16)];
      mc.putImageData(imagem, 0, 0);
      c.imageSmoothingEnabled = false;
      c.drawImage(mapa, 0, 0, w, h);
    };
  },
};
