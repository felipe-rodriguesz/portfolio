/*
 * O FR em raios, no fim da página. Componente ElectricLogo, do React Bits (https://reactbits.dev).
 * Quando o e-mail é copiado, o logo vira um sinal de visto e depois volta.
 */
import { Component, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ElectricLogo, { prepareShape } from './vendor/react-bits/ElectricLogo.jsx';
import { menosMovimento } from './util.js';
import fr from './figuras/fr.svg';
import visto from './figuras/visto.svg';

function Raio() {
  const [figura, setFigura] = useState(fr);
  const calmo = menosMovimento.matches;

  useEffect(() => {
    if (calmo) return undefined;
    prepareShape(visto); // deixa o traçado pronto, para a troca não engasgar
    let volta = 0;
    const copiou = () => {
      clearTimeout(volta);
      setFigura(visto);
      volta = setTimeout(() => setFigura(fr), 3600);
    };
    document.addEventListener('email-copiado', copiou);
    return () => { clearTimeout(volta); document.removeEventListener('email-copiado', copiou); };
  }, [calmo]);

  return (
    <ElectricLogo
      src={figura}
      color="#ffffff"
      glowColor="#9bf5dc"
      scale={0.74}
      thickness={1.7}
      strands={3}
      bend={0.42}
      crackle={1.1}
      glow={0.9}
      fill={0.16}
      flicker={0.4}
      speed={calmo ? 0 : 1.8}
      arcs={calmo ? 0 : 0.8}
      interactive={!calmo}
      cursorRadius={120}
    />
  );
}

// Sem WebGL 2 o componente falha ao montar, e o espaço dele some.
class Rede extends Component {
  state = { caiu: false };
  static getDerivedStateFromError() { return { caiu: true }; }
  componentDidCatch() { this.props.aoCair(); }
  render() { return this.state.caiu ? null : this.props.children; }
}

export const montarRaio = (caixa, aoCair) => createRoot(caixa).render(<Rede aoCair={aoCair}><Raio /></Rede>);
