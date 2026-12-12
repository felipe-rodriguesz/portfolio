/*
 * A faixa do laboratório: doze versões prontas do número desenhado.
 * As imagens saem do mesmo motor do palco, uma por vez, e são refeitas quando o número muda.
 */
import { aoVer, umaVez } from '../util.js';
import { numero } from '../numero.js';

const ALTURA = 560;
// [categoria, estilo, cor, proporção, controles, tempo, giro]
const VERSOES = [
  ['fundo', 0, 0, 4 / 3, [0.42, 0.35, 0.4], 4, [0, 0]],
  ['forma', 0, 0, 1, [0.5, 0.6, 0.4], 4, [-0.55, 0.14]],
  ['textura', 1, 3, 0.8, [0.4, 0.6, 0.3], 2, [0, 0]],
  ['fundo', 1, 1, 1, [0.35, 0.3, 0.4], 6, [0, 0]],
  ['forma', 1, 4, 0.8, [0.45, 0.8, 0.4], 4, [0.5, 0.1]],
  ['textura', 0, 2, 1, [0.4, 0.7, 0.2], 3, [0, 0]],
  ['fundo', 2, 3, 4 / 3, [0.4, 0.3, 0.4], 5, [0, 0]],
  ['forma', 2, 3, 1, [0.6, 0.9, 0.4], 4, [0.45, -0.16]],
  ['textura', 2, 0, 0.8, [0.35, 0.6, 0.1], 2, [0, 0]],
  ['fundo', 0, 4, 1, [0.7, 0.55, 0.4], 9, [0, 0]],
  ['forma', 0, 2, 0.8, [0.7, 0.4, 0.4], 4, [0.6, 0.12]],
  ['textura', 1, 4, 1, [0.25, 0.7, 0.3], 5, [0, 0]],
].map(([categoria, estilo, cor, proporcao, valores, t, giro]) => ({ categoria, estilo, cor, proporcao, valores, t, giro }));

const NOMES = { fundo: 'Fundo', forma: 'Forma', textura: 'Textura' };

export function faixa(caixa, { motor, fotoPronta, estilos, cores, aoEscolher }) {
  if (!motor) { caixa.hidden = true; return; }
  const lugar = caixa.querySelector('[data-lab-faixa]');
  let mostrar = null;
  let perto = false;
  let velha = true;
  let rodada = 0;
  let espera = 0;

  const pausa = (ms) => new Promise((r) => { setTimeout(r, ms); });

  async function refazer() {
    const esta = ++rodada;
    velha = false;
    await fotoPronta;
    const telas = [];
    for (const v of VERSOES) {
      let tela = null;
      // O programa da categoria pode ainda estar compilando: tenta de novo em instantes.
      for (let i = 0; !tela && i < 150; i++) {
        await pausa(i ? 60 : 16);
        if (esta !== rodada) return;
        tela = motor.fotografar({ modo: v.categoria, estilo: v.estilo, cores: cores[v.cor][1], valores: v.valores, t: v.t, giro: v.giro, cursor: [0, 0, 0], notas: [] }, Math.round(ALTURA * v.proporcao), ALTURA);
      }
      if (!tela) { velha = true; return; }
      telas.push(tela);
    }
    mostrar?.(VERSOES.map((v, i) => ({
      id: `${esta}-${i}`, canvas: telas[i], title: estilos[v.categoria][v.estilo], subtitle: `${NOMES[v.categoria]} em ${cores[v.cor][0].toLowerCase()}`,
    })));
  }

  umaVez(caixa, () => {
    import('./faixa.jsx').then(({ montarFaixa }) => {
      mostrar = montarFaixa(lugar, (i) => aoEscolher(VERSOES[i]));
      aoVer(caixa, (v) => { perto = v; if (v && velha) refazer(); }, { rootMargin: '500px' });
    }).catch(() => { caixa.hidden = true; });
  }, { rootMargin: '700px' });

  // Espera a pessoa terminar o desenho antes de refazer as doze imagens.
  numero.addEventListener('mudou', () => {
    velha = true;
    rodada++;
    clearTimeout(espera);
    espera = setTimeout(() => { if (perto && mostrar) refazer(); }, 900);
  });
}
