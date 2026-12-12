/* Quatro desenhos: fundo, forma, textura e som, todos a partir do campo de distância do número. */
export const MAX_NOTAS = 8;

export const VERTICE = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

/** Cada categoria tem o próprio programa: compilar só o necessário é bem mais rápido. */
export const fragmento = (modo) => `#version 300 es
precision highp float;
uniform vec2 uTela;
uniform float uT;
uniform int uEstilo;
uniform vec3 uFundo, uMeio, uLuz;
uniform vec3 uA;            // os três controles, de 0 a 1
uniform sampler2D uSdf, uFoto;
uniform vec2 uGiro;
uniform vec3 uCursor;       // posição e força
uniform vec4 uNotas[${MAX_NOTAS}]; // posição, idade, altura
out vec4 saida;

float sdf(vec2 p) {
  vec2 uv = vec2(p.x + .5, .5 - p.y);
  vec2 q = clamp(uv, .004, .996);
  return texture(uSdf, q).r + length(uv - q) * .9;
}
float acaso(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y);
}
vec2 torcer(vec2 p, float forca) {
  vec2 q = vec2(ruido(p * 2.3 + uT * .12), ruido(p * 2.3 + vec2(7.1, 3.4) - uT * .1)) - .5;
  return p + q * forca;
}
vec3 rampa(float k) { k = clamp(k, 0., 1.); return k < .5 ? mix(uFundo, uMeio, k * 2.) : mix(uMeio, uLuz, k * 2. - 1.); }
float perto(vec2 p, float foco) { vec2 v = p - uCursor.xy; return uCursor.z * exp(-dot(v, v) * foco); }

// Fundo ----------------------------------------------------------------
float altura(vec2 p, float freq) { return sin(sdf(torcer(p, uA.y * .55)) * freq * .62 - uT) * .5 + .5; }
vec3 fundo(vec2 p) {
  float freq = mix(9., 46., uA.x);
  float puxa = perto(p, 14.);
  if (uEstilo == 0) { // ondas: linhas que afinam ao se afastar do número
    float d = sdf(torcer(p, uA.y * .55 * smoothstep(0., .3, sdf(p)))) + puxa * .09;
    float f = d * freq - uT;
    float w = fwidth(d) * freq;
    float grosso = mix(.36, .05, clamp(d * 1.5, 0., 1.));
    float linha = 1. - smoothstep(grosso - w, grosso + w, abs(fract(f) - .5));
    vec3 cor = mix(uFundo, mix(uLuz, uMeio, clamp(d * 2.2, 0., 1.)), linha);
    return mix(uLuz, cor, smoothstep(-.004, .004, d));
  }
  if (uEstilo == 1) { // dobras: o campo vira um tecido iluminado
    float e = .006;
    float a = altura(p, freq);
    vec3 n = normalize(vec3(a - altura(p + vec2(e, 0), freq), a - altura(p + vec2(0, e), freq), e * 9.));
    vec3 l = normalize(vec3(-.6, .7, .55));
    float dif = max(dot(n, l), 0.);
    float brilho = pow(max(reflect(-l, n).z, 0.), 22.);
    return mix(mix(uFundo, uMeio, a * .55 + dif * .55), uLuz, clamp(brilho * .9 + puxa * .5, 0., 1.));
  }
  // malha: quadrados que crescem conforme a onda passa
  float n = mix(22., 74., uA.x);
  vec2 cel = (floor(p * n) + .5) / n;
  float dc = sdf(torcer(cel, uA.y * .5 * smoothstep(0., .3, sdf(cel))));
  float onda = sin(dc * 26. - uT * 1.4) * .5 + .5;
  float lado = mix(.08, .42, onda * exp(-max(dc, 0.) * 1.5)) + perto(cel, 30.) * .2;
  if (dc < 0.) lado = .46;
  vec2 g = abs(fract(p * n) - .5);
  float w = n / uTela.y;
  float dentro = 1. - smoothstep(lado - w, lado + w, max(g.x, g.y));
  return mix(uFundo, dc < 0. ? uLuz : mix(uMeio, uLuz, onda * onda * exp(-max(dc, 0.) * 5.)), dentro);
}

// Forma ----------------------------------------------------------------
vec3 girar(vec3 v) { // da câmera para o objeto
  float cy = cos(uGiro.x), sy = sin(uGiro.x), cx = cos(uGiro.y), sx = sin(uGiro.y);
  v = vec3(v.x, cx * v.y - sx * v.z, sx * v.y + cx * v.z);
  return vec3(cy * v.x - sy * v.z, v.y, sy * v.x + cy * v.z);
}
float corpo(vec3 p) {
  float macio = mix(.004, .05, uA.y);
  float esp = max(mix(.035, .24, uA.x), macio);
  vec2 w = vec2(sdf(p.xy) + macio, abs(p.z) - esp + macio);
  return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - macio;
}
vec3 estudio(vec3 r) { // luzes de estúdio: uma faixa larga, uma fina, uma de cor e o chão
  vec3 c = mix(uFundo * .35, uMeio * .8, smoothstep(.15, .95, r.y * .5 + .5));
  c += vec3(1) * smoothstep(.2, .06, abs(r.x * .8 + r.y * .35 - .42)) * smoothstep(-.5, .1, r.y);
  c += mix(uLuz, vec3(1), .4) * .9 * smoothstep(.12, .03, abs(r.y - .55 + r.x * .2));
  c += uLuz * .6 * smoothstep(.32, 0., abs(r.x + .72)) * smoothstep(-.7, .3, r.y);
  return mix(c, uFundo * .15, smoothstep(-.05, -.35, r.y) * .7);
}
vec3 forma(vec2 p) {
  vec3 rdc = normalize(vec3(p * .56, -1.));
  vec3 ro = girar(vec3(0, 0, 2.1)), rd = girar(rdc);
  vec3 ceu = mix(uFundo, uMeio, exp(-dot(p, p) * 2.6) * .5);
  ceu = mix(ceu, uFundo * .45, .6 * exp(-pow((p.y + .45) * 12., 2.) - p.x * p.x * 12.));
  float t = 1.2;
  bool bateu = false;
  for (int i = 0; i < 90; i++) {
    float d = corpo(ro + rd * t);
    if (d < .001) { bateu = true; break; }
    t += d * .8;
    if (t > 3.1) break;
  }
  if (!bateu) return ceu;
  vec3 pos = ro + rd * t;
  // Normal no espaço da câmera: as luzes ficam paradas e o reflexo corre pela peça.
  float e = .012;
  vec3 X = girar(vec3(e, 0, 0)), Y = girar(vec3(0, e, 0)), Z = girar(vec3(0, 0, e));
  vec3 n = normalize(vec3(corpo(pos + X) - corpo(pos - X), corpo(pos + Y) - corpo(pos - Y), corpo(pos + Z) - corpo(pos - Z)));
  vec3 r = reflect(rdc, n);
  float frente = max(dot(n, -rdc), 0.);
  float borda = pow(1. - frente, 4.);
  if (uEstilo == 0) // cromo, com a franja de cor das bordas de uma lente
    return mix(vec3(estudio(r + vec3(.02, 0, 0)).r, estudio(r).g, estudio(r - vec3(.02, 0, 0)).b) * 1.05, vec3(1), borda * .35);
  if (uEstilo == 1) { // pérola: a cor muda com o ângulo
    vec3 filme = .5 + .5 * cos(6.2831 * (frente * 1.3 + pos.y * 1.1 + pos.x * .6 + vec3(0., .18, .36)));
    vec3 cor = mix(mix(uMeio, uLuz, filme), vec3(1), .25) * (.45 + .6 * max(dot(n, normalize(vec3(-.4, .8, .6))), 0.));
    return cor + estudio(r) * .25 + borda * .4;
  }
  float dif = max(dot(n, normalize(vec3(-.5, .75, .55))), 0.); // borracha: fosca, com contorno de luz
  return uLuz * (.18 + .85 * dif) + uMeio * borda * 1.2 + pow(max(r.z * .6 + r.y * .55, 0.), 9.) * .16;
}

// Textura ----------------------------------------------------------------
float tom(vec2 p, float lod) { // claridade da foto do topo, com o rosto no centro
  vec2 uv = vec2(p.x / (1.5 * .6915) + .47, (.54 - p.y) / 1.5);
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return 0.;
  vec4 f = textureLod(uFoto, uv, max(lod, 0.));
  float l = dot(f.rgb, vec3(.3, .55, .15)) / max(f.a, .001);
  l = smoothstep(.02, mix(1.05, .6, uA.y), l) + .08;
  return clamp(l, 0., 1.) * smoothstep(.3, .7, f.a);
}
vec3 textura(vec2 p) {
  float n = mix(78., 20., uA.x);
  float lod = log2(1410. / 1.5 / n);
  float mao = perto(p, 20.);
  if (uEstilo == 0) { // carimbo: cada ponto da foto é o número
    vec2 id = floor(p * n);
    float l = tom((id + .5) / n, lod - .5);
    float a = sin(uT * 1.3 + acaso(id) * 6.28) * (uA.z * .7 + mao);
    vec2 g = mat2(cos(a), -sin(a), sin(a), cos(a)) * (fract(p * n) - .5);
    float s = mix(.6, 1.6, l) * (1. + mao * .5);
    float d = sdf(g / s) * s;
    float w = n * .8 / uTela.y;
    return mix(uFundo, mix(uMeio, uLuz, smoothstep(.1, .55, l)), smoothstep(w, -w, d) * smoothstep(.02, .1, l));
  }
  if (uEstilo == 1) { // linhas: o contorno do número desenha o retrato
    float l = tom(p, lod - 2.);
    float f = sdf(p * .8) * n * 1.15 - uT * uA.z + mao;
    float w = n * 1.15 * .8 / uTela.y;
    float g = mix(.02, .47, l);
    return mix(uFundo, mix(uMeio, uLuz, l), (1. - smoothstep(g - w, g + w, abs(fract(f) - .5))) * smoothstep(0., .06, l));
  }
  // pixels: quatro tons, com a trama ordenada dos primeiros computadores
  vec2 id = floor(p * n);
  float l = tom((id + .5) / n, lod);
  ivec2 b = ivec2(mod(id, 4.));
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  float limiar = (float(m[b.y * 4 + b.x]) + .5) / 16. - .5;
  float onda = sin(sdf((id + .5) / n) * 18. - uT * 1.5) * uA.z * .28;
  return rampa(floor(clamp(l + onda * step(.02, l) + mao * .4, 0., 1.) * 3. + limiar + .5) / 3.);
}

// Som ----------------------------------------------------------------
vec3 som(vec2 p) {
  float d = sdf(p);
  float onda = 0., ponto = 0.;
  for (int i = 0; i < ${MAX_NOTAS}; i++) {
    vec4 n = uNotas[i];
    if (n.z > 2.5) continue;
    float r = length(p - n.xy);
    onda += exp(-pow((r - n.z * .62) * mix(26., 12., n.z / 2.5), 2.)) * exp(-n.z * 1.7) * mix(.7, 1.2, n.w);
    ponto += smoothstep(.06 * exp(-n.z * 2.5) + .003, 0., r - .012) * exp(-n.z * 3.);
  }
  float dentro = smoothstep(.003, -.003, d);
  float f = (d - onda * .045) * 30. - uT * .4;
  float linha = 1. - smoothstep(.04, .04 + 60. / uTela.y, abs(fract(f) - .5));
  vec3 cor = mix(uFundo, uMeio, clamp(linha * exp(-max(d, 0.) * 2.4) * .8 + onda * .5, 0., 1.));
  cor = mix(cor, uMeio, dentro);
  return mix(cor, uLuz, clamp(ponto + onda * linha * .9 + dentro * onda * .8, 0., 1.));
}

void main() {
  vec2 p = (gl_FragCoord.xy - .5 * uTela) / uTela.y;
  vec3 cor = ${modo}(p);
  saida = vec4(cor + (acaso(gl_FragCoord.xy * .37) - .5) / 255., 1.);
}`;
