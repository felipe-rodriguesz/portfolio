import { topoPorSecao } from './topo.js';
import { redeNeural } from './rede.js';
import { copiarEmail, devRoast, etapasMeiu, entradaNoSistema, logoEmRaios, tecnologias, textoQueAcende } from './secoes.js';
import { galeria } from './galeria.js';
import { passagens } from './passagens.js';
import { laboratorio } from './laboratorio/index.js';

topoPorSecao();

// O resto da página fica abaixo da primeira tela: é preparado logo depois que ela aparece.
const preparar = () => [redeNeural, etapasMeiu, devRoast, entradaNoSistema, tecnologias, galeria, textoQueAcende, copiarEmail, logoEmRaios, passagens, laboratorio].forEach((parte) => parte());
// Quem chega por um link de seção, ou recarrega no meio, precisa da altura final desde já.
const recarregou = performance.getEntriesByType('navigation')[0]?.type !== 'navigate';
if (location.hash || recarregou || document.hidden) preparar();
else requestAnimationFrame(() => setTimeout(preparar));

// Os fundos e as letras que reagem são enfeite: entram depois que a página já está pronta.
const ocioso = window.requestIdleCallback ?? ((acao) => setTimeout(acao, 200));
const comecar = () => ocioso(() => import('./ilhas.jsx').then((m) => m.ilhas()).catch(() => {}), { timeout: 1500 });
if (document.readyState === 'complete') comecar();
else addEventListener('load', comecar, { once: true });
