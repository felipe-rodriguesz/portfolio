/* Program do OGL que compila em segundo plano. Só pode desenhar depois que `pronto()` responder true. */
import { Program } from 'ogl';
import { INTERVALO, terminou } from './compilacao.js';

export class ProgramaEmEspera extends Program {
  // Chamado pelo construtor do OGL: envia os shaders e não pergunta o resultado.
  setShaders({ vertex, fragment }) {
    const { gl } = this;
    [[this.vertexShader, vertex], [this.fragmentShader, fragment]].forEach(([shader, fonte]) => {
      gl.shaderSource(shader, fonte);
      gl.compileShader(shader);
    });
    gl.linkProgram(this.program);
    this.conferido = false;
    this.proxima = performance.now() + INTERVALO;
  }

  pronto() {
    if (this.conferido) return true;
    if (performance.now() < this.proxima) return false;
    this.proxima = performance.now() + INTERVALO;
    if (this.gl.isContextLost() || !terminou(this.gl, [this.program])) return false;
    // O OGL lê uniforms e atributos logo depois de ligar o programa. Como ele já está ligado,
    // esse passo é pulado e só a leitura acontece.
    const { gl } = this;
    this.gl = new Proxy(gl, {
      get: (alvo, nome) => {
        if (nome === 'linkProgram') return () => {};
        const valor = alvo[nome];
        return typeof valor === 'function' ? valor.bind(alvo) : valor;
      },
    });
    super.setShaders({});
    this.gl = gl;
    this.conferido = true;
    return true;
  }
}
