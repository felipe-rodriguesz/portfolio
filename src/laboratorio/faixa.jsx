/* Faixa de versões: componente FlexCarousel, do React Bits (https://reactbits.dev). */
import { createRoot } from 'react-dom/client';
import FlexCarousel from '../vendor/react-bits/FlexCarousel.jsx';

/** Devolve uma função que recebe as imagens e atualiza a faixa. */
export function montarFaixa(lugar, aoEscolher) {
  const raiz = createRoot(lugar);
  return (itens) => raiz.render(
    <FlexCarousel
      items={itens}
      label="Doze versões do número. Use as setas para percorrer e Enter para abrir nos controles."
      preset="liquid"
      bend={0.22}
      intro="rise"
      cardHeight={0.56}
      gap={10}
      focusOnClick={false}
      captureWheel={false}
      onSelect={aoEscolher}
    />,
  );
}
