/* Motor do laboratório: prepara o WebGL, guarda as texturas e desenha um quadro por vez. */
import { fragmento, MAX_NOTAS, VERTICE } from './shader.js';

const LADO = 192; // resolução do campo de distância
const MODOS = ['fundo', 'forma', 'textura', 'som'];
const UNIFORMES = ['uTela', 'uT', 'uEstilo', 'uFundo', 'uMeio', 'uLuz', 'uA', 'uSdf', 'uFoto', 'uGiro', 'uCursor', 'uNotas'];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function criarMotor(tela) {
  const gl = tela.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return null;
  let texSdf;
  let texFoto;
  let foto = null;
  let campo = null;

  // Compilar pode levar mais de um segundo. Com esta extensão o navegador faz isso
  // em segundo plano, e o quadro só é desenhado quando o programa fica pronto.
  let paralelo = null;
  let programas = {};
  const iniciar = (modo) => {
    const prog = gl.createProgram();
    const partes = [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, fragmento(modo)]].map(([tipo, fonte]) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      return s;
    });
    gl.linkProgram(prog);
    return (programas[modo] = { prog, partes, u: null, falhou: false });
  };
  const obter = (modo) => {
    const p = programas[modo] ?? iniciar(modo);
    if (p.u || p.falhou) return p;
    if (paralelo && !gl.getProgramParameter(p.prog, paralelo.COMPLETION_STATUS_KHR)) return null;
    if (!gl.getProgramParameter(p.prog, gl.LINK_STATUS)) {
      if (gl.isContextLost()) return null;
      p.falhou = true;
      console.error(p.partes.map((s) => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(p.prog));
      return p;
    }
    gl.useProgram(p.prog);
    p.u = Object.fromEntries(UNIFORMES.map((n) => [n, gl.getUniformLocation(p.prog, n)]));
    gl.uniform1i(p.u.uSdf, 0);
    gl.uniform1i(p.u.uFoto, 1);
    return p;
  };
  // Depois que a categoria visível aparece, adianta as outras, uma de cada vez,
  // para não ocupar a placa de vídeo com quatro compilações juntas.
  const adiantar = () => {
    if (!paralelo) return;
    const modo = MODOS.find((m) => !programas[m]?.u && !programas[m]?.falhou);
    if (modo) obter(modo);
  };
  const textura = (unidade) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unidade);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const enviarCampo = () => {
    if (!campo) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texSdf);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, LADO, LADO, 0, gl.RED, gl.FLOAT, campo);
  };
  const enviarFoto = () => {
    if (!foto) return;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texFoto);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(foto instanceof ImageBitmap)); // o bitmap já chega multiplicado
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, foto);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  };
  const preparar = () => {
    paralelo = gl.getExtension('KHR_parallel_shader_compile');
    programas = {};
    gl.bindVertexArray(gl.createVertexArray());
    texSdf = textura(0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 1, 1, 0, gl.RED, gl.FLOAT, new Float32Array([1]));
    texFoto = textura(1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    enviarCampo();
    enviarFoto();
  };
  preparar();
  tela.addEventListener('webglcontextlost', (e) => e.preventDefault());
  tela.addEventListener('webglcontextrestored', preparar);

  const notas = new Float32Array(MAX_NOTAS * 4);
  function pintar({ modo, estilo, cores, valores, t, giro, cursor, notas: lista }, w, h) {
    if (gl.isContextLost()) return false;
    const p = obter(modo);
    if (!p) return false;
    if (p.falhou) return true;
    const { u } = p;
    gl.useProgram(p.prog);
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.uTela, w, h);
    gl.uniform1f(u.uT, t);
    gl.uniform1i(u.uEstilo, estilo);
    gl.uniform3fv(u.uFundo, rgb(cores[0]));
    gl.uniform3fv(u.uMeio, rgb(cores[1]));
    gl.uniform3fv(u.uLuz, rgb(cores[2]));
    gl.uniform3fv(u.uA, valores);
    gl.uniform2fv(u.uGiro, giro);
    gl.uniform3fv(u.uCursor, cursor);
    notas.fill(9); // idade 9: nota que já sumiu
    lista.slice(-MAX_NOTAS).forEach((n, i) => notas.set(n, i * 4));
    gl.uniform4fv(u.uNotas, notas);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    adiantar();
    return true;
  }
  return {
    lado: LADO,
    definirCampo(novo) { campo = novo; enviarCampo(); },
    definirFoto(img) { foto = img; enviarFoto(); },
    /** Devolve false enquanto o programa da categoria ainda não está pronto. */
    desenhar(quadro) {
      return pintar(quadro, tela.width, tela.height);
    },
    /** Desenha fora da tela e devolve um canvas com a imagem, ou null se o programa não está pronto. */
    fotografar(quadro, w, h) {
      if (gl.isContextLost() || !obter(quadro.modo)) return null;
      const alvo = textura(2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const moldura = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, moldura);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, alvo, 0);
      pintar(quadro, w, h);
      const dados = new Uint8ClampedArray(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(dados.buffer));
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(moldura);
      gl.deleteTexture(alvo);
      // O WebGL guarda as linhas de baixo para cima.
      const imagem = new ImageData(w, h);
      for (let y = 0; y < h; y++) imagem.data.set(dados.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
      const copia = Object.assign(document.createElement('canvas'), { width: w, height: h });
      copia.getContext('2d').putImageData(imagem, 0, 0);
      return copia;
    },
  };
}
