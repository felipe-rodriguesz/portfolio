import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { campoDeDistancia, exemplos, normalizar, numero } from '../src/numero.js';
import { melodia } from '../src/laboratorio/melodia.js';
import { lerPesos, prever } from '../src/leopanet.js';

const semNaN = (lista) => lista.every(Number.isFinite);

test('normalizar centraliza e ajusta o tamanho', () => {
  const pontos = normalizar([[[0.1, 0.1], [0.3, 0.2]]], 0.6).flat();
  assert.ok(Math.abs(pontos[0][0] - 0.2) < 1e-9);
  assert.ok(Math.abs(pontos[1][0] - 0.8) < 1e-9);
  assert.ok(Math.abs((pontos[0][1] + pontos[1][1]) / 2 - 0.5) < 1e-9);
});

test('normalizar aceita desenho vazio e um ponto só', () => {
  assert.deepEqual(normalizar([]), []);
  assert.deepEqual(normalizar([[[0.2, 0.9]]]), [[[0.5, 0.5]]]);
});

test('o campo é negativo no traço e positivo fora dele', () => {
  const campo = campoDeDistancia([[[0.5, 0.2], [0.5, 0.8]]], 32, 0.06);
  assert.ok(campo[16 * 32 + 16] < 0);
  assert.ok(campo[16 * 32 + 2] > 0.3);
  assert.ok(semNaN([...campo]));
});

test('o campo aceita desenho vazio, um ponto e pontos repetidos', () => {
  assert.ok(semNaN([...campoDeDistancia([], 8)]));
  assert.ok(campoDeDistancia([[[0.5, 0.5]]], 33, 0.06)[16 * 33 + 16] < 0);
  assert.ok(semNaN([...campoDeDistancia([[[0.5, 0.5], [0.5, 0.5]]], 8)]));
});

test('a melodia tem um passo por nota e segue a altura do desenho', () => {
  const notas = melodia([[[0.5, 0.15], [0.5, 0.85]]], 8);
  assert.equal(notas.length, 8);
  assert.equal(notas[0].semitons, 21);
  assert.equal(notas.at(-1).semitons, 0);
  assert.ok(notas.every((n, i) => !i || n.semitons <= notas[i - 1].semitons));
});

test('a melodia aceita desenho vazio, um ponto e pontos repetidos', () => {
  assert.deepEqual(melodia([]), []);
  assert.equal(melodia([[[0.4, 0.4]]]).length, 1);
  assert.equal(melodia([[[0.4, 0.4], [0.4, 0.4]]]).length, 1);
  assert.ok(exemplos.every((e) => semNaN(melodia(e).flatMap((n) => [n.x, n.y, n.semitons, n.lado]))));
});

test('um desenho vazio não apaga o número atual', () => {
  const antes = numero.tracos;
  numero.definir({ tracos: [] });
  assert.equal(numero.tracos, antes);
});

test('a rede continua lendo com os pesos publicados', () => {
  const bruto = readFileSync(new URL('../public/assets/rede/leopanet.bin', import.meta.url));
  const pesos = lerPesos(bruto.buffer.slice(bruto.byteOffset, bruto.byteOffset + bruto.length));
  // Um "1" simples: barra vertical no meio do quadro.
  const pixels = Uint8ClampedArray.from({ length: 784 }, (_, i) => (i % 28 >= 13 && i % 28 <= 14 && i >= 28 * 4 && i < 28 * 24 ? 255 : 0));
  const { probabilidades: p } = prever(pixels, pesos);
  assert.equal(p.indexOf(Math.max(...p)), 1);
  assert.ok(Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-6);
});
