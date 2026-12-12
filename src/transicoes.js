/*
 * Partes em JavaScript das transições do Transitions.dev (https://transitions.dev),
 * de Jakub Antalik. O CSS correspondente está em estilo/transicoes.css.
 */
import { menosMovimento } from './util.js';

const ms = (nome) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(nome)) || 0;

/** Text states swap: o texto antigo sobe e some, o novo chega de baixo. */
export function trocarTexto(el, novo) {
  clearTimeout(el._troca);
  if (el.textContent === novo && !el.classList.contains('is-exit')) return;
  if (menosMovimento.matches) { el.textContent = novo; return; }
  el.classList.add('is-exit');
  el._troca = setTimeout(() => {
    el.textContent = novo;
    el.classList.remove('is-exit');
    el.classList.add('is-enter-start');
    void el.offsetHeight;
    el.classList.remove('is-enter-start');
  }, ms('--text-swap-dur') || 150);
}

/** Text morph: as letras em comum ficam paradas, só o trecho diferente muda. */
export function transformarTexto(el, novo) {
  const antigo = el.dataset.text ?? el.textContent;
  if (antigo === novo) return;
  el.dataset.text = novo;
  clearTimeout(el._morphTimer);
  if (menosMovimento.matches) { el.textContent = novo; return; }
  let a = 0;
  while (a < antigo.length && a < novo.length && antigo[a] === novo[a]) a++;
  let b = 0;
  while (b < antigo.length - a && b < novo.length - a && antigo.at(-1 - b) === novo.at(-1 - b)) b++;
  const troca = document.createElement('span');
  troca.className = 't-morph-swap';
  const sai = document.createElement('span');
  sai.className = 't-morph-old';
  sai.setAttribute('aria-hidden', 'true');
  sai.textContent = antigo.slice(a, antigo.length - b);
  const entra = document.createElement('span');
  entra.className = 't-morph-new';
  entra.textContent = novo.slice(a, novo.length - b);
  troca.append(sai, entra);
  el.textContent = '';
  el.append(novo.slice(0, a), troca, novo.slice(novo.length - b));
  troca.style.width = `${sai.getBoundingClientRect().width}px`;
  void troca.offsetWidth;
  troca.classList.add('is-morphing');
  troca.style.width = `${entra.getBoundingClientRect().width}px`;
  el._morphTimer = setTimeout(() => { el.textContent = novo; }, Math.max(ms('--text-morph-dur'), ms('--text-morph-resize-dur')) + 40);
}

/** Number pop-in: cada algarismo que mudou gira em um tambor. */
export function trocarNumero(grupo, novo, antigo = grupo.textContent.trim()) {
  let iguais = 0;
  while (iguais < antigo.length && iguais < novo.length && antigo[iguais] === novo[iguais]) iguais++;
  grupo.classList.remove('is-animating');
  grupo.replaceChildren();
  [...novo].forEach((letra, i) => {
    const nova = document.createElement('span');
    nova.className = 't-digit';
    nova.textContent = letra;
    if (i < iguais || !/\d/.test(letra)) {
      nova.dataset.same = '';
      grupo.append(nova);
      return;
    }
    const vaga = document.createElement('span');
    vaga.className = 't-digit-slot';
    const doFim = novo.length - 1 - i;
    if (doFim < 2) vaga.dataset.stagger = String(2 - doFim);
    const velha = antigo[antigo.length - (novo.length - i)];
    if (velha && /\d/.test(velha)) {
      const sai = document.createElement('span');
      sai.className = 't-digit-old';
      sai.setAttribute('aria-hidden', 'true');
      sai.textContent = velha;
      vaga.append(sai);
    }
    vaga.append(nova);
    grupo.append(vaga);
  });
  void grupo.offsetHeight;
  grupo.classList.add('is-animating');
}

/** Tabs sliding: o marcador viaja até a opção ativa. `eixo` é 'x' ou 'y'. */
export function marcador(barra, marca, ativa, eixo = 'x') {
  const mover = (animado = true) => {
    const alvo = ativa();
    barra.toggleAttribute('data-sem-marca', !alvo);
    if (!alvo) return;
    if (!animado) marca.style.transition = 'none';
    if (eixo === 'x') {
      marca.style.transform = `translate(${alvo.offsetLeft}px, ${alvo.offsetTop}px)`;
      marca.style.width = `${alvo.offsetWidth}px`;
      marca.style.height = `${alvo.offsetHeight}px`;
    } else {
      marca.style.transform = `translateY(${alvo.offsetTop}px)`;
      marca.style.height = `${alvo.offsetHeight}px`;
    }
    if (!animado) { void marca.offsetWidth; marca.style.transition = ''; }
  };
  new ResizeObserver(() => mover(false)).observe(barra);
  document.fonts?.ready.then(() => mover(false));
  return mover;
}

/** Card tilt: o cartão inclina na direção do cursor. Só com mouse. */
export function inclinar(area, maximo = 7) {
  const cartao = area.querySelector('.t-tilt-card');
  const voltar = () => {
    area.classList.remove('is-hover');
    cartao.classList.remove('is-tilting');
    cartao.style.setProperty('--tilt-rx', '0deg');
    cartao.style.setProperty('--tilt-ry', '0deg');
  };
  area.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || menosMovimento.matches) return;
    const r = area.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    area.classList.add('is-hover');
    cartao.classList.add('is-tilting');
    cartao.style.setProperty('--tilt-ry', `${((px - 0.5) * maximo).toFixed(2)}deg`);
    cartao.style.setProperty('--tilt-rx', `${((0.5 - py) * maximo).toFixed(2)}deg`);
  });
  area.addEventListener('pointerleave', voltar);
}
