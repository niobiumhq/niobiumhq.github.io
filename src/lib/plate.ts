import { film } from "./film";

const MOST = 16;
const STEPS = 256;
const GROW = 1100;

const VERTEX = `#version 300 es
void main() { vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 0, 1); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D colours;
uniform vec2 size, lamp;
uniform float count, scale, layers[${MOST}];
out vec4 colour;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
void main() {
  vec2 p = gl_FragCoord.xy / size, q = gl_FragCoord.xy / scale;
  float x = min(p.x * count, count - .001);
  int i = int(x);
  float film = layers[i];
  // A bath never leaves a perfectly even film.
  float uneven = (noise(vec2(p.x * count * 2., p.y * 3.)) - .5) * min(3., film * .12);
  // The metal is brushed, so the lamp turns into a long soft streak.
  float brush = noise(vec2(q.x * .9, q.y * .012)) * .6 + noise(vec2(q.x * .35 + 9., q.y * .004)) * .4;
  vec2 away = p - lamp;
  float light = exp(-pow((away.x + (brush - .5) * .1) * 2.1, 2.)) * (.55 + .45 * exp(-away.y * away.y * 1.6));
  // Seen from the side the light takes a shorter way through the film, and the colour shifts.
  float tilt = away.x * .9, s = sin(atan(tilt)) / 2.3;
  float way = (film + uneven) * sqrt(1. - s * s) * (1. - .06 * abs(tilt));
  vec3 c = max(texture(colours, vec2((way + .5) / ${STEPS}., .5)).rgb, 0.);
  c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.15);
  c = c * (.34 + 1.5 * light) * (.82 + .36 * brush) + .05 * pow(light, 4.) * brush;
  // A scribed line keeps the bands apart, also the bare ones.
  float line = float(i) / count * size.x, near = abs(gl_FragCoord.x - floor(line) - .5);
  if (i > 0 && near < scale) c *= .62;
  c /= 1. + .35 * c;
  colour = vec4(pow(max(c, 0.), vec3(1. / 2.2)), 1);
}`;

let table: Float32Array | undefined;
const colours = () => {
  if (!table) {
    table = new Float32Array(STEPS * 4);
    for (let i = 0; i < STEPS; i++) table.set([...film(i), 1], i * 4);
  }
  return table;
};

export type Plate = { set: (layers: number[], still?: boolean) => void; free: () => void };

/** Draws the metal. It draws only when something changes: a layer grows, the lamp moves, the page scrolls. Null means the browser can't. */
export function plate(canvas: HTMLCanvasElement, calm: boolean): Plate | null {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, STEPS, 1, 0, gl.RGBA, gl.FLOAT, colours());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const place = (name: string) => gl.getUniformLocation(program, name);
  const [uSize, uLamp, uCount, uScale, uLayers] = ["size", "lamp", "count", "scale", "layers"].map(place);

  const now = new Float32Array(MOST);
  const from = new Float32Array(MOST);
  const goal = new Float32Array(MOST);
  const start = new Float64Array(MOST);
  const lamp = { x: 0.3, y: 0.7 };
  const aim = { x: 0.3, y: 0.7 };
  let [count, frame, last, seen, hand, scale] = [1, 0, 0, false, false, 1];

  const draw = (time: number) => {
    frame = 0;
    if (!seen || !canvas.width) return;
    const passed = Math.min(64, time - last || 16);
    last = time;
    let busy = false;
    for (let i = 0; i < count; i++) {
      if (now[i] === goal[i]) continue;
      const t = Math.min(1, Math.max(0, (time - start[i]) / GROW));
      now[i] = t === 1 ? goal[i] : from[i] + (goal[i] - from[i]) * (1 - (1 - t) ** 3);
      busy = true;
    }
    const pull = calm ? 1 : 1 - Math.exp(-passed / 140);
    for (const k of ["x", "y"] as const) {
      lamp[k] += (aim[k] - lamp[k]) * pull;
      if (Math.abs(aim[k] - lamp[k]) > 0.001) busy = true;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uSize, canvas.width, canvas.height);
    gl.uniform2f(uLamp, lamp.x, lamp.y);
    gl.uniform1f(uCount, count);
    gl.uniform1f(uScale, scale);
    gl.uniform1fv(uLayers, now);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (busy) wake();
    else last = 0;
  };
  const wake = () => {
    frame ||= requestAnimationFrame(draw);
  };

  // Without a mouse the light moves with the page, as if the plate was tilted in the hand.
  const scrolled = () => {
    if (!seen || hand || calm) return;
    const b = canvas.getBoundingClientRect();
    aim.x = 0.12 + 0.76 * Math.min(1, Math.max(0, 1 - b.top / innerHeight));
    aim.y = 0.6;
    wake();
  };
  const moved = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !seen) return;
    const b = canvas.getBoundingClientRect();
    const near = (at: number, from: number, to: number) => at > from - 80 && at < to + 80;
    const had = hand;
    hand = near(e.clientX, b.left, b.right) && near(e.clientY, b.top, b.bottom);
    if (!hand) return had ? scrolled() : undefined;
    aim.x = (e.clientX - b.left) / b.width;
    aim.y = 1 - (e.clientY - b.top) / b.height;
    wake();
  };
  const measure = new ResizeObserver(([e]) => {
    const { width, height } = e.contentRect;
    // Brushed metal doesn't need every pixel of a sharp screen.
    scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(1.8e6 / Math.max(1, width * height)));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    if (seen) cancelAnimationFrame(frame), draw(performance.now());
  });
  const watch = new IntersectionObserver(([e]) => {
    const first = !seen && e.isIntersecting;
    seen = e.isIntersecting;
    if (!first) return;
    // Layers that were waiting begin to grow when somebody can see them.
    const time = performance.now();
    for (let i = 0; i < count; i++) if (now[i] !== goal[i]) (from[i] = now[i]), (start[i] = time + i * 60);
    scrolled();
    wake();
  });
  if (!calm) {
    addEventListener("scroll", scrolled, { passive: true });
    addEventListener("pointermove", moved, { passive: true });
  }
  measure.observe(canvas);
  watch.observe(canvas);
  return {
    set(layers, still = calm) {
      count = layers.length;
      const time = performance.now();
      let step = 0;
      layers.forEach((v, i) => {
        if (goal[i] === v && !still) return;
        goal[i] = v;
        from[i] = now[i];
        start[i] = time + step++ * 60;
        if (still) now[i] = v;
      });
      if (seen) wake();
    },
    free() {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", scrolled);
      removeEventListener("pointermove", moved);
      measure.disconnect();
      watch.disconnect();
    },
  };
}
