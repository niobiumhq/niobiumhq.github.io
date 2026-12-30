/** The metal niobium has no pigment. A clear film of oxide on it shifts the light, and its thickness decides the colour.
 *  This is that physics: light that comes back from the top of the film meets light that comes back from the metal under it. */
type Rgb = [number, number, number];

/** One bell of the curves that describe how the eye sees a wavelength (Wyman, Sloan, Shirley 2013). */
const bell = (l: number, at: number, left: number, right: number) => Math.exp(-0.5 * ((l - at) / (l < at ? left : right)) ** 2);

/** The colour of a film this many nanometres thick, in linear sRGB. It can leave the gamut, so it isn't clipped here. */
export function film(nm: number): Rgb {
  let [x, y, z, white] = [0, 0, 0, 0];
  for (let l = 380; l <= 720; l += 5) {
    const n = 2.24 + 3.2e4 / (l * l);
    const [mn, mk] = [2.6 + (l - 400) * 0.0006, 2.9 + (l - 550) * 0.0012];
    const top = (1 - n) / (1 + n);
    const [a, b, size] = [n - mn, n + mn, (n + mn) ** 2 + mk * mk];
    const [re, im] = [(a * b - mk * mk) / size, (mk * b + a * mk) / size];
    const turn = (-4 * Math.PI * n * nm) / l;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const [er, ei] = [re * c - im * s, re * s + im * c];
    const back = ((top + er) ** 2 + ei ** 2) / ((1 + top * er) ** 2 + (top * ei) ** 2);
    const green = 0.821 * bell(l, 568.8, 46.9, 40.5) + 0.286 * bell(l, 530.9, 16.3, 31.1);
    x += back * (1.056 * bell(l, 599.8, 37.9, 31) + 0.362 * bell(l, 442, 16, 26.7) - 0.065 * bell(l, 501.1, 20.4, 26.2));
    y += back * green;
    z += back * (1.217 * bell(l, 437, 11.8, 36) + 0.681 * bell(l, 459, 26, 13.8));
    white += green;
  }
  [x, y, z] = [x / white, y / white, (z / white) * 1.0888];
  return [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
}

/** The same colour for a stylesheet, about as bright as the lit plate. */
export function tint(nm: number) {
  const eight = (v: number) => Math.round(255 * Math.min(1, Math.max(0, v * 1.05)) ** (1 / 2.2));
  return `rgb(${film(nm).map(eight).join(" ")})`;
}

/** Bands standing next to each other. */
export const bands = (layers: number[]) =>
  `linear-gradient(90deg, ${layers.map((nm, i) => `${tint(nm)} ${((i / layers.length) * 100).toFixed(3)}% ${(((i + 1) / layers.length) * 100).toFixed(3)}%`).join(", ")})`;
