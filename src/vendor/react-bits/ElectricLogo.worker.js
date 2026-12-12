// Calcula o traçado fora da linha principal, para a rolagem não parar.
import { shapeFromPixels } from './ElectricLogo.shape.js';

addEventListener('message', ({ data: { id, pixels, w, h } }) => {
  const shape = shapeFromPixels(pixels, w, h);
  postMessage({ id, shape }, shape ? [shape.field.buffer, shape.glow.buffer] : []);
});
