'use client';

/**
 * 3D particle wave behind the E-Recruiter hero.
 * Adapted from "Scroll Wave Field" by Originkit. Same shaders; the Framer
 * controls became constants, colours come from the page theme, and the one
 * eased hover value replaces the motion library.
 */
import { useEffect, useRef } from 'react';

/* ---- look ---- */
const COLOR_TOKENS = ['--p-brand', '--p-chart', '--p-action'];
const WAVE = { height: 200, length: 2070, speed: 110 };
const TILT = 12;
const CAMERA_HEIGHT = 50; // percent
const DOT = 2.2;
const SCATTER = 108;
const CURSOR = { radius: 25, lift: 70 };

/* ---- world ---- */
const FIELD_W = 3600;
const FIELD_D = 7000;
const CAM_Z = 700;
const FOV = 60;
const CAM_Y_FULL = 550;
const CAM_REF_AREA = 1200 * 800;

const VERT = `
precision highp float;
attribute vec2 aGrid;
attribute vec2 aSeed;
uniform vec2  uRes;
uniform float uFocal;
uniform float uTime;
uniform float uAmp;
uniform float uScatter;
uniform float uFreq;
uniform vec2  uDir;
uniform float uFlow;
uniform float uDepth;
uniform float uCamY;
uniform float uCamZ;
uniform float uPitch;
uniform float uDot;
uniform float uColorCount;
uniform vec2  uJit;
uniform vec3  uColors[8];
uniform vec3  uCursor;
uniform float uCurR;
uniform float uCurS;
uniform float uHover;
varying vec3  vCol;
varying float vA;
varying float vHot;

vec3 pickColor(float sel) {
  float idx = floor(sel * uColorCount);
  vec3 c = uColors[0];
  for (int i = 1; i < 8; i++) {
    if (float(i) >= uColorCount) break;
    if (float(i) == idx) c = uColors[i];
  }
  return c;
}

float surf(vec2 q) {
  return sin(q.x) * 0.55 + sin(q.x * 0.55 + q.y * 1.15) * 0.30 + sin(q.y * 0.75) * 0.22;
}

void main() {
  vec2 w = aGrid + (aSeed - 0.5) * uJit;
  w.y = uCamZ + mod(w.y - uFlow - uCamZ, uDepth);
  float h3 = fract(sin(dot(aSeed, vec2(91.37, 47.13))) * 12345.678);
  float h = surf(w * uFreq - uDir * uTime) * uAmp + (h3 - 0.5) * uScatter;

  float cd = length(w - uCursor.xy);
  float g = exp(-(cd * cd) / (uCurR * uCurR)) * uCursor.z;
  h += g * uCurS;
  float g2 = g * g; g2 = g2 * g2; g2 = g2 * g2;

  vec3 p = vec3(w.x, h - uCamY, w.y - uCamZ);
  float c = cos(uPitch);
  float s = sin(uPitch);
  float ry = p.y * c + p.z * s;
  float rz = -p.y * s + p.z * c;

  if (rz < 40.0) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
    vCol = uColors[0];
    vA = 0.0;
    vHot = 0.0;
    return;
  }

  gl_Position = vec4(p.x * uFocal / rz / (uRes.x * 0.5), ry * uFocal / rz / (uRes.y * 0.5), 0.0, 1.0);
  float rad = max(uDot * uFocal / rz, 0.55);
  gl_PointSize = clamp(rad * 2.0 * (1.0 + g2 * uHover * 0.20), 1.0, 220.0);

  float bri = 0.28 + h3 * 0.72;
  vec2 bq = w * vec2(0.0040, 0.0032) - uDir * uTime * 0.30;
  float band = sin(bq.x) + sin(bq.y);
  float sel = fract((band + 2.0) * 0.25 + (aSeed.y - 0.5) * 0.55);
  vCol = pickColor(sel);

  float lum = dot(vCol, vec3(0.299, 0.587, 0.114));
  vHot = (0.25 + 0.75 * lum) * bri * bri * 0.7 + g2 * uHover * 0.55;
  float fog = (1.0 - smoothstep(2800.0, 6400.0, rz)) * smoothstep(70.0, 240.0, rz);
  vA = bri * fog * (1.0 + g2 * uHover * 0.55);
}
`;

const FRAG = `
precision highp float;
varying vec3  vCol;
varying float vA;
varying float vHot;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float a = (1.0 - smoothstep(0.90, 1.0, d)) * vA;
  vec3 col = vCol + vec3(1.0) * pow(1.0 - d, 10.0) * vHot * 0.9;
  gl_FragColor = vec4(col * a, a);
}
`;

/** "#rrggbb" to 0..1 channels. */
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16) / 255 || 0);

/** Deterministic, so the points never reshuffle. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function WaveField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas?.parentElement;
    if (!canvas || !area) return;
    const gl = canvas.getContext('webgl', { antialias: false, depth: false });
    if (!gl) return; // the hero keeps its plain background

    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('WaveField:', gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    const U = (name: string) => gl.getUniformLocation(program, name);

    // fewer points on phones
    const phone = window.matchMedia('(max-width: 767px)').matches;
    const columns = phone ? 100 : 140;
    const rows = columns * 2;
    const count = columns * rows;
    const spacingX = FIELD_W / (columns - 1);
    const spacingZ = FIELD_D / (rows - 1);
    const grid = new Float32Array(count * 2);
    const seed = new Float32Array(count * 2);
    const rnd = random(0x5eed);
    for (let i = 0; i < count; i++) {
      // columns is even, so none sits at x = 0 (one there stacks into a bright seam)
      grid[i * 2] = -FIELD_W / 2 + (i % columns) * spacingX;
      grid[i * 2 + 1] = Math.floor(i / columns) * spacingZ;
      seed[i * 2] = rnd();
      seed[i * 2 + 1] = rnd();
    }
    const buffers = [
      ['aGrid', grid],
      ['aSeed', seed],
    ].map(([name, data]) => {
      const buffer = gl.createBuffer()!;
      const location = gl.getAttribLocation(program, name as string);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data as Float32Array, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
      return buffer;
    });

    const styles = getComputedStyle(canvas);
    const palette = new Float32Array(8 * 3);
    COLOR_TOKENS.forEach((token, i) => palette.set(rgb(styles.getPropertyValue(token)), i * 3));

    const pitch = (TILT * Math.PI) / 180;
    gl.uniform3fv(U('uColors[0]'), palette);
    gl.uniform1f(U('uColorCount'), COLOR_TOKENS.length);
    gl.uniform1f(U('uAmp'), WAVE.height);
    gl.uniform1f(U('uScatter'), SCATTER);
    gl.uniform1f(U('uFreq'), (Math.PI * 2) / WAVE.length);
    gl.uniform2f(U('uDir'), 0, -1);
    gl.uniform1f(U('uDepth'), FIELD_D);
    gl.uniform1f(U('uCamZ'), CAM_Z);
    gl.uniform1f(U('uPitch'), pitch);
    gl.uniform1f(U('uDot'), phone ? DOT * 1.6 : DOT);
    gl.uniform2f(U('uJit'), spacingX * 0.25, spacingZ * 0.7);
    gl.uniform1f(U('uCurR'), (CURSOR.radius / 100) * (FIELD_W / 2));
    gl.uniform1f(U('uCurS'), CURSOR.lift);
    gl.uniform1f(U('uHover'), 1);
    const uTime = U('uTime');
    const uFlow = U('uFlow');
    const uCursor = U('uCursor');
    const uCamY = U('uCamY');
    const uRes = U('uRes');
    const uFocal = U('uFocal');
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    let camY = 0;
    let focal = 1;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      const scale = Math.min(2.5, Math.max(0.5, Math.sqrt((w * h) / CAM_REF_AREA)));
      camY = (CAMERA_HEIGHT / 100) * CAM_Y_FULL * scale;
      focal = canvas.height / (2 * Math.tan(((FOV / 2) * Math.PI) / 180));
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uFocal, focal);
      gl.uniform1f(uCamY, camY);
    };

    // hover: `target` is wanted, `amount` and (x, y) ease towards it
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, amount: 0, target: 0 };
    let hitX = 0;
    let hitZ = FIELD_D;
    let phase = 0;
    let flow = 0;

    const draw = () => {
      if (pointer.amount > 0.001) {
        // cast the pointer onto the ground plane (inverse of the projection)
        const dx = (pointer.x * dpr - canvas.width / 2) / focal;
        const dy = -(pointer.y * dpr - canvas.height / 2) / focal;
        const wy = dy * Math.cos(pitch) - Math.sin(pitch);
        if (wy < -1e-4) {
          const t = -camY / wy;
          hitX = dx * t;
          hitZ = CAM_Z + (dy * Math.sin(pitch) + Math.cos(pitch)) * t;
        }
      }
      gl.uniform1f(uTime, phase);
      gl.uniform1f(uFlow, flow);
      gl.uniform3f(uCursor, hitX, hitZ, pointer.amount);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      const k = 1 - Math.exp(-dt * 6);
      pointer.amount += (pointer.target - pointer.amount) * k;
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      phase += dt * (WAVE.speed / 100);
      flow = (flow + dt * WAVE.speed * (260 / 160)) % FIELD_D;
      draw();
    };

    const observer = new ResizeObserver(() => {
      resize();
      draw();
    });
    observer.observe(canvas);

    // run only while the hero is on screen
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting && !still) raf = requestAnimationFrame(frame);
    });
    visibility.observe(canvas);

    // listen on the hero, because its text sits above the canvas
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      if (pointer.amount < 0.002) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      pointer.target = 1;
    };
    const leave = () => {
      pointer.target = 0;
    };
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', leave);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      visibility.disconnect();
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', leave);
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
      // no loseContext(): React would get the same dead context on remount
    };
  }, []);

  return <canvas ref={ref} className="hi-wave" aria-hidden="true" />;
}
