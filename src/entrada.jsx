/*
 * A entrada no Gerenciador de tarefas: a tela do sistema cresce com a rolagem até ocupar tudo,
 * e a versão de celular sobe por cima. Componente ScrollExpand, do React Bits (https://reactbits.dev).
 */
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ScrollExpand from './vendor/react-bits/ScrollExpand.jsx';

const emPe = matchMedia('(max-aspect-ratio: 9/10)');

function Entrada({ desktop, celular }) {
  const [vertical, setVertical] = useState(emPe.matches);
  useEffect(() => {
    const mudou = () => setVertical(emPe.matches);
    emPe.addEventListener('change', mudou);
    return () => emPe.removeEventListener('change', mudou);
  }, []);

  // Em telas em pé, a própria versão de celular preenche o espaço; a outra ficaria cortada.
  const tela = vertical ? celular : desktop;
  const inicio = vertical ? 66 : 62;
  return (
    <ScrollExpand
      key={vertical ? 'celular' : 'desktop'}
      src={tela.src}
      alt={tela.alt}
      startWidth={inicio}
      startHeight={inicio}
      mediaZoom={inicio / 100 + 0.005} // a tela aparece inteira na moldura, em vez de ampliada e cortada
      startRadius={vertical ? 26 : 18}
      scrollDistance={1.1}
      holdDistance={0.6}
      smoothing={0.06}
      overlayScrim={0}
      useWindowScroll
      extra={vertical ? null : <img className="entrada-celular" src={celular.src} alt={celular.alt} width="640" height="1385" draggable="false" />}
    />
  );
}

export const montarEntrada = (caixa, telas) => createRoot(caixa).render(<Entrada {...telas} />);
