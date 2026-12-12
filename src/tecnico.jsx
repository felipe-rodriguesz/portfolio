/*
 * Títulos técnicos: "Laboratório" e "DevRoast" como letras em um programa de desenho.
 * Componente TechText, do React Bits (https://reactbits.dev). O texto do <h2> continua na página,
 * invisível, e dá a medida exata de onde as letras desenhadas devem ficar.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import TechText from './vendor/react-bits/TechText.jsx';

const ESTILOS = {
  laboratorio: { destaque: () => '#9bf5dc', intro: 'assemble', introDuration: 1.8, specks: 14 },
  devroast: { destaque: (roast) => (roast ? '#ff6b61' : '#10b981'), intro: 'type', introDuration: 1.5, specks: 5 },
};

function Titulo({ titulo, texto, estilo, comIntro }) {
  const area = useRef(null);
  const linha = useRef(null);
  const [medida, setMedida] = useState(null);
  const [roast, setRoast] = useState(false);
  const { destaque, intro, ...resto } = ESTILOS[estilo];

  useLayoutEffect(() => {
    const medir = () => {
      const css = getComputedStyle(titulo);
      const a = area.current.getBoundingClientRect();
      const l = linha.current.getBoundingClientRect();
      const corpo = parseFloat(css.fontSize);
      setMedida({ fontSize: corpo, letterSpacing: parseFloat(css.letterSpacing) / corpo, fontWeight: Number(css.fontWeight), originX: l.left - a.left, originY: l.bottom - a.top });
    };
    medir();
    const olho = new ResizeObserver(medir);
    olho.observe(titulo);
    return () => olho.disconnect();
  }, [titulo]);

  useEffect(() => {
    const ouvir = (e) => setRoast(e.detail);
    document.addEventListener('roast', ouvir);
    return () => document.removeEventListener('roast', ouvir);
  }, []);

  return (
    <>
      <span className="tecnico-texto" aria-hidden="true"><i ref={linha} />{texto}</span>
      <span ref={area} className="tecnico-area" aria-hidden="true">
        {medida && (
          <TechText
            text={texto}
            fontFamily="'Archivo Larga'"
            {...medida}
            {...resto}
            accentColor={destaque(roast)}
            intro={comIntro ? intro : 'none'}
            speed={0.8}
            bounce={0.45}
          />
        )}
      </span>
    </>
  );
}

export async function montarTitulo(titulo) {
  const texto = titulo.textContent.trim();
  await document.fonts.load("800 64px 'Archivo Larga'", texto);
  // Quem já está lendo o título não o vê sumir para entrar de novo.
  const comIntro = titulo.getBoundingClientRect().top > innerHeight * 0.88;
  titulo.setAttribute('aria-label', texto);
  createRoot(titulo).render(<Titulo titulo={titulo} texto={texto} estilo={titulo.dataset.tecnico} comIntro={comIntro} />);
}
