/*
 * Vigia o ritmo da tela enquanto um efeito aparece. Se os quadros atrasam, o efeito passa a ser
 * desenhado com menos pixels; se isso não ajudar, o gargalo é outro e a resolução volta.
 */
import { aoVer } from './util.js';

const NIVEIS = [1, 0.75, 0.55];
const JANELA = 60; // quadros por medição
const LIMITE = 20; // ms por quadro, ou 50 por segundo

export function vigiarRitmo(alvo, aoMudar) {
  let nivel = 0;
  let quadro = 0;
  let antes = 0;
  let soma = 0;
  let contados = 0;
  let aquecendo = true;
  let anterior = 0;

  const parar = () => { cancelAnimationFrame(quadro); quadro = 0; };
  const encerrar = () => { olho.disconnect(); parar(); };
  const passo = (agora) => {
    quadro = requestAnimationFrame(passo);
    const dt = agora - antes;
    antes = agora;
    soma += Math.min(dt, 100); // uma pausa isolada não é lentidão
    if (++contados < JANELA) return;
    const media = soma / contados;
    soma = 0;
    contados = 0;
    if (aquecendo) { aquecendo = false; return; }
    if (nivel && anterior && media > anterior * 0.92) {
      aoMudar(NIVEIS[nivel - 1]);
      encerrar();
      return;
    }
    anterior = 0;
    if (media < LIMITE) return;
    if (nivel === NIVEIS.length - 1) { encerrar(); return; }
    anterior = media;
    aquecendo = true; // trocar a resolução custa alguns quadros
    aoMudar(NIVEIS[++nivel]);
  };
  const olho = aoVer(alvo, (visivel) => {
    parar();
    if (!visivel) return;
    soma = 0;
    contados = 0;
    aquecendo = true;
    antes = performance.now();
    quadro = requestAnimationFrame(passo);
  });
  return encerrar;
}
