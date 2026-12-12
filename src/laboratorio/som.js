/* O número toca: cada nota sai da altura do traço. Nada soa antes de um clique. */
export function criarSom({ aoTocar }) {
  let ctx = null;
  let saida = null;
  let eco = null;
  let retorno = null;
  let relogio = 0;
  let indice = 0;
  let proxima = 0;
  let notas = [];
  let ajuste = { timbre: 0, andamento: 0.45, tom: 0.45, eco: 0.4, certezas: [] };

  const abrir = () => {
    if (ctx) return;
    ctx = new AudioContext();
    saida = ctx.createGain();
    saida.gain.value = 0.55;
    saida.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    eco = ctx.createDelay(1);
    retorno = ctx.createGain();
    retorno.gain.value = 0;
    eco.connect(retorno).connect(eco);
    eco.connect(saida);
  };
  const passo = () => 0.34 - 0.24 * ajuste.andamento;

  // Timbre "da rede": as dez certezas viram o volume dos dez primeiros harmônicos.
  const ondaDaRede = () => {
    const imag = new Float32Array(12);
    imag[1] = 0.6;
    ajuste.certezas.forEach((p, i) => { imag[i + 1] += Math.sqrt(p) / Math.sqrt(i + 1); });
    return ctx.createPeriodicWave(new Float32Array(12), imag);
  };

  const tocarNota = (nota, quando) => {
    const freq = 440 * 2 ** ((Math.round(42 + ajuste.tom * 24) + nota.semitons - 69) / 12);
    const osc = ctx.createOscillator();
    const volume = ctx.createGain();
    const lado = ctx.createStereoPanner();
    lado.pan.value = nota.lado * 0.7;
    let [dura, pico] = [0.5, 0.24];
    if (ajuste.timbre === 0) osc.setPeriodicWave(ondaDaRede());
    else if (ajuste.timbre === 1) [osc.type, dura, pico] = ['sine', 1.3, 0.3];
    else [osc.type, dura, pico] = ['triangle', 0.32, 0.5];
    osc.frequency.value = ajuste.timbre === 2 ? freq / 2 : freq;
    volume.gain.setValueAtTime(0, quando);
    volume.gain.linearRampToValueAtTime(pico, quando + 0.008);
    volume.gain.exponentialRampToValueAtTime(0.0001, quando + dura);
    osc.connect(volume).connect(lado);
    if (ajuste.timbre === 1) { // cristal: um parcial agudo, que some logo
      const alto = ctx.createOscillator();
      const g = ctx.createGain();
      alto.frequency.value = freq * 3.01;
      g.gain.setValueAtTime(0.09, quando);
      g.gain.exponentialRampToValueAtTime(0.0001, quando + 0.35);
      alto.connect(g).connect(lado);
      alto.start(quando);
      alto.stop(quando + 0.4);
    }
    const envio = ctx.createGain();
    envio.gain.value = ajuste.eco * 0.7;
    lado.connect(saida);
    lado.connect(envio).connect(eco);
    osc.start(quando);
    osc.stop(quando + dura + 0.05);
    setTimeout(() => { if (relogio) aoTocar(nota); }, Math.max(0, (quando - ctx.currentTime) * 1000));
  };

  const agendar = () => {
    eco.delayTime.setTargetAtTime(passo() * 1.5, ctx.currentTime, 0.05);
    retorno.gain.setTargetAtTime(ajuste.eco * 0.6, ctx.currentTime, 0.05);
    while (notas.length && proxima < ctx.currentTime + 0.12) {
      tocarNota(notas[indice % notas.length], proxima);
      indice++;
      // Uma pausa curta antes de recomeçar o desenho.
      proxima += passo() * (indice % notas.length === 0 ? 2 : 1);
    }
  };

  return {
    get tocando() { return Boolean(relogio); },
    ajustar(novo) { ajuste = { ...ajuste, ...novo }; },
    definirNotas(novas) { notas = novas; indice = 0; },
    async tocar() {
      abrir();
      await ctx.resume();
      if (relogio) return;
      indice = 0;
      proxima = ctx.currentTime + 0.06;
      relogio = setInterval(agendar, 40);
      agendar();
    },
    parar() {
      clearInterval(relogio);
      relogio = 0;
      ctx?.suspend();
    },
  };
}
