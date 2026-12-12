import { topoPorSecao } from './topo.js';
import { redeNeural } from './rede.js';
import { copiarEmail, devRoast, etapasMeiu, inclinacao, tecnologias, textoQueAcende } from './secoes.js';
import { galeria } from './galeria.js';
import { passagens } from './passagens.js';
import { laboratorio } from './laboratorio/index.js';

topoPorSecao();
redeNeural();
etapasMeiu();
devRoast();
inclinacao();
tecnologias();
galeria();
textoQueAcende();
copiarEmail();
passagens();
laboratorio();

// Os fundos e as letras que reagem são enfeite: entram depois que a página já está pronta.
const ocioso = window.requestIdleCallback ?? ((acao) => setTimeout(acao, 200));
const comecar = () => ocioso(() => import('./ilhas.jsx').then((m) => m.ilhas()).catch(() => {}), { timeout: 1500 });
if (document.readyState === 'complete') comecar();
else addEventListener('load', comecar, { once: true });
