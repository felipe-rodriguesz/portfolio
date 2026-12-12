/*
 * O anel de "Mais projetos". Componente CircularCarousel, do React Bits (https://reactbits.dev),
 * com as capas animadas do site no lugar das fotos.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import CircularCarousel from './vendor/react-bits/CircularCarousel.jsx';

function Capa({ animar, ...resto }) {
  const tela = useRef(null);
  useEffect(() => animar(tela.current), [animar]);
  return <canvas ref={tela} width="480" height="360" {...resto} />;
}

function Anel({ projetos, controle, aoMudar, aoPronto }) {
  const [{ categoria, parado }, setEstado] = useState({ categoria: 'todos', parado: false });
  const api = useRef(null);
  const frente = useRef(0);

  useEffect(() => {
    controle.estado = (novo) => setEstado((e) => ({ ...e, ...novo }));
    controle.focar = (i) => api.current?.focus(i);
    aoMudar(0);
    aoPronto();
  }, [controle, aoMudar, aoPronto]);

  const items = useMemo(() => projetos.map((p) => ({
    title: p.nome,
    subtitle: p.feitoCom,
    dimmed: categoria !== 'todos' && p.categoria !== categoria,
    render: (props) => <Capa animar={p.animar} {...props} />,
  })), [projetos, categoria]);

  return (
    <CircularCarousel
      items={items}
      apiRef={api}
      label="Carrossel de projetos. Use as setas para girar e Enter para abrir no GitHub."
      preset="orbit"
      cardWidth={340}
      aspectRatio={4 / 3}
      speed={10}
      autoplay={parado || categoria !== 'todos' ? 'off' : 'drift'}
      depthFade={0.8}
      fadeColor="#f3f0fd"
      captions
      onChange={(i) => { frente.current = i; aoMudar(i); }}
      // Um cartão de trás só vem para a frente; o da frente abre o projeto.
      onItemClick={(_, i) => { if (i === frente.current) window.open(projetos[i].endereco, '_blank', 'noopener'); }}
    />
  );
}

export const montarAnel = (caixa, props) => createRoot(caixa).render(<Anel {...props} />);
