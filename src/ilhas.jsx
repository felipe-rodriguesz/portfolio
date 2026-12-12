/*
 * Ilhas React: os fundos vivos e as letras que reagem ao cursor.
 * Componentes do React Bits (https://reactbits.dev), de David Haz, em vendor/react-bits.
 * Cada fundo só é baixado quando a seção dele se aproxima da tela.
 */
import { Component, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import VariableProximity from './vendor/react-bits/VariableProximity.jsx';
import { $$, aoVer, menosMovimento, umaVez } from './util.js';
import { vigiarRitmo } from './ritmo.js';

const celular = matchMedia('(max-width: 700px)');

const FUNDOS = {
  fibras: {
    baixar: () => import('./vendor/react-bits/GhostFibers.jsx'),
    ajustes: () => ({
      glowColor: '#a98bff', lineColor: '#f1ebff', secondaryColor: '#9bf5dc', gradient: 'across', fiberStyle: 'lines',
      speed: 0.35, layers: 2, threads: celular.matches ? 30 : 44, thickness: 1.5,
      scale: 1.1, rotation: -24, glow: 0.9, brightness: 1.9, depthOfField: 0.45, vignette: 0, grain: 0, particles: 0.15, dpr: 1,
    }),
  },
  relevo: {
    baixar: () => import('./vendor/react-bits/Topography.jsx'),
    ajustes: () => ({
      color: '#17603b', lightMode: true, lineCount: 20, lineWidth: 1.1, elevation: 1.1, tilt: 38, speed: 0.14, morph: 0.18,
      glow: 0, depthOfField: 0.2, fog: 0.5, opacity: 0.5, mouseRadius: 1.2, mouseStrength: 0.7, dpr: celular.matches ? 1 : 1.5,
    }),
  },
  terminal: {
    entrada: 'pageLoadAnimation',
    baixar: () => import('./vendor/react-bits/FaultyTerminal.jsx'),
    ajustes: ({ roast }) => ({
      glyphs: 'characters', scale: celular.matches ? 2.4 : 1.6, digitSize: 1.3, curvature: 0, vignette: 0, scanlineIntensity: 0.15,
      tint: roast ? '#ff6b61' : '#10b981', brightness: roast ? 0.75 : 0.42, glitchAmount: roast ? 3.2 : 1, flickerAmount: roast ? 1 : 0.4,
      timeScale: roast ? 0.6 : 0.22, scramble: roast ? 1 : 0.4, glow: 0.4, mouseStrength: 0.3, dpr: 1,
    }),
  },
  pontos: {
    baixar: () => import('./vendor/react-bits/DotField.jsx'),
    ajustes: () => ({
      pattern: 'hex', dotRadius: 2, dotSpacing: 20, gradientFrom: '#6f8a14', gradientTo: '#8fae1e', glowColor: '#14150d', lightMode: true,
      baseOpacity: 0.5, cursorRadius: 280, bulgeStrength: 0.8, waveAmplitude: 5, speed: 0.6, holdToZoom: false, maxDevicePixelRatio: 1.5,
    }),
  },
  ondas: {
    baixar: () => import('./vendor/react-bits/GradientWaves.jsx'),
    ajustes: () => ({
      horizonColor: '#5a2bf2', waveColor: '#3a14bd', crestColor: '#7f5ff6', backgroundColor: '#5a2bf2',
      speed: 0.25, amplitude: 2.2, tilt: 66, grain: 0.08, brightness: 1, quality: celular.matches ? 'low' : 'medium', dpr: 1.25,
    }),
  },
};

// Se um fundo falhar, a cor da seção continua lá.
class Rede extends Component {
  state = { caiu: false };
  static getDerivedStateFromError() { return { caiu: true }; }
  render() { return this.state.caiu ? null : this.props.children; }
}

let roastLigado = false;
document.addEventListener('roast', (e) => { roastLigado = e.detail; });

function Fundo({ caixa, Efeito, ajustes, fixos }) {
  const [roast, setRoast] = useState(roastLigado);
  const [fator, setFator] = useState(1);
  useEffect(() => {
    const ouvir = (e) => setRoast(e.detail);
    setRoast(roastLigado); // pode ter mudado entre o desenho e este momento
    document.addEventListener('roast', ouvir);
    return () => document.removeEventListener('roast', ouvir);
  }, []);
  useEffect(() => (menosMovimento.matches ? undefined : vigiarRitmo(caixa, setFator)), [caixa]);

  const { dpr, maxDevicePixelRatio, ...resto } = ajustes({ roast });
  // Nunca mais pixels do que a tela tem, e menos ainda se o aparelho não acompanhar.
  const pixels = Math.min(devicePixelRatio || 1, dpr ?? maxDevicePixelRatio) * fator;
  const resolucao = dpr ? { dpr: pixels } : { maxDevicePixelRatio: pixels };
  return <Efeito {...resto} {...resolucao} {...fixos} />;
}

// Os fundos recém-vistos ficam montados e parados, para a volta ser imediata. O limite existe
// porque cada um ocupa uma vaga de WebGL, e os celulares só dão oito por página.
const MONTADOS = 3;
const montados = [];

function montarFundo(caixa) {
  const { baixar, ajustes, entrada = 'intro' } = FUNDOS[caixa.dataset.fundoVivo];
  let raiz = null;
  let estreia = true; // a animação de entrada só acontece na primeira vez
  const fundo = { perto: false, desmontar };

  function desmontar() {
    const tela = caixa.querySelector('canvas');
    raiz?.unmount();
    tela?.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); // nem todo componente libera sozinho
    raiz = null;
    caixa.removeAttribute('data-vivo');
    montados.splice(montados.indexOf(fundo), 1);
  }

  aoVer(caixa, async (visivel) => {
    fundo.perto = visivel;
    if (!visivel) return;
    const modulo = await baixar().catch(() => null);
    if (!modulo || !fundo.perto) return;
    // O navegador pode ter tomado a vaga de WebGL enquanto a seção estava longe.
    if (raiz && caixa.querySelector('canvas')?.getContext('webgl2')?.isContextLost()) desmontar();
    if (raiz) return;
    montados.push(fundo);
    if (montados.length > MONTADOS) montados.find((f) => !f.perto)?.desmontar();
    raiz = createRoot(caixa);
    const fixos = { [entrada]: estreia, onReady: () => caixa.setAttribute('data-vivo', '') };
    raiz.render(<Rede><Fundo caixa={caixa} Efeito={modulo.default} ajustes={ajustes} fixos={fixos} /></Rede>);
    estreia = false;
  }, { rootMargin: '1200px' }); // com folga, para a compilação terminar antes de a seção chegar
}

// "peso largura peso-perto-do-cursor": a mesma ideia dos algarismos da rede.
function montarLetras(el) {
  const [peso, largura, perto] = el.dataset.peso.split(' ');
  const texto = el.textContent.trim();
  const eTitulo = el.matches('h2');
  if (eTitulo) el.setAttribute('aria-label', texto);
  const raio = () => Math.max(140, Math.min(420, innerWidth * 0.2));
  createRoot(el).render(
    <VariableProximity
      label={texto}
      fromFontVariationSettings={`'wght' ${peso}, 'wdth' ${largura}`}
      toFontVariationSettings={`'wght' ${perto}, 'wdth' ${largura}`}
      radius={raio()}
      falloff="gaussian"
      smoothing={0.35}
    />,
  );
}

export function ilhas() {
  $$('[data-fundo-vivo]').forEach(montarFundo);
  // Com movimento reduzido, os títulos técnicos ficam como texto comum.
  if (!menosMovimento.matches) {
    $$('[data-tecnico]').forEach((el) => umaVez(el, () => {
      import('./tecnico.jsx').then((m) => m.montarTitulo(el)).catch(() => {});
    }, { rootMargin: '600px' }));
  }
  // Sem mouse não há cursor para reagir: o texto simples do HTML basta.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.fonts.ready.then(() => $$('[data-peso]').forEach((el) => umaVez(el, () => montarLetras(el), { rootMargin: '300px' })));
  }
}
