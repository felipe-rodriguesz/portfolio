/*
 * Compilação de shaders sem parar a página. Perguntar cedo demais se um programa ficou pronto
 * prende a rolagem até a placa de vídeo terminar, às vezes por segundos. Aqui a compilação corre
 * em segundo plano e `acao` só é chamada quando não há mais o que esperar.
 */
export const INTERVALO = 100; // perguntar também custa: a resposta vem da placa de vídeo, que está ocupada

export function terminou(gl, programas) {
  const paralelo = gl.getExtension('KHR_parallel_shader_compile');
  return !paralelo || programas.every((p) => gl.getProgramParameter(p, paralelo.COMPLETION_STATUS_KHR));
}

/** Devolve uma função que cancela a espera. */
export function aoCompilar(gl, programas, acao) {
  let espera = 0;
  const conferir = () => {
    if (gl.isContextLost()) return;
    if (terminou(gl, programas)) acao();
    else espera = setTimeout(conferir, INTERVALO);
  };
  espera = setTimeout(conferir, INTERVALO);
  return () => clearTimeout(espera);
}
