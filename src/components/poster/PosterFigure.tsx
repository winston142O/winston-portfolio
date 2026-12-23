"use client";

import { useEffect, useRef, useState } from "react";
import { attachTilt, requestTilt, tiltNeedsPermission, useStage } from "./stage";

/**
 * The poster's triple exposure, live: the portrait is thresholded into flat
 * ink in a fragment shader, with tan, peach and red copies offset behind it.
 * The copies ride springs, so they trail the cursor, kick on click and fly
 * apart as the hero scrolls away.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform vec3 uFig;     // figure box in canvas px: left, bottom, size
uniform vec2 uOff[3];  // tan, peach, red offsets in figure units
uniform float uNight;   // 1 when printing reversed out of black
uniform vec4 uInk;     // print progress per pass: tan, peach, red, black

const vec3 PAPER = vec3(0.937, 0.910, 0.847);
const vec3 INK   = vec3(0.055, 0.051, 0.047);
const vec3 RED   = vec3(0.945, 0.180, 0.125);
const vec3 PEACH = vec3(1.000, 0.770, 0.620);
const vec3 TAN   = vec3(0.780, 0.610, 0.420);

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// x: how much ink the plate lays down here, y: whether we are inside the figure
vec2 plate(vec2 uv, float thr, float progress){
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec2(0.0);
  vec4 t = texture2D(uTex, uv);
  // Rough the edges up a little, the way a hand-cut stencil prints
  float n = (noise(uv * 150.0) - 0.5) * 0.07 + (noise(uv * 34.0) - 0.5) * 0.05;
  float inside = smoothstep(0.44, 0.56, t.a + n * 0.8);
  float dark = 1.0 - smoothstep(thr - 0.025, thr + 0.025, t.r + n);
  // Each pass is pulled top to bottom
  float wipe = smoothstep(0.0, 0.06, progress * 1.12 - (1.0 - uv.y) + n);
  return vec2(dark, 1.0) * inside * wipe;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - uFig.xy) / uFig.z;
  vec3 paper = mix(PAPER, INK, uNight);
  vec3 col = paper;
  float a = 0.0;

  float tan_ = plate(uv - uOff[0], 0.5, uInk.x).x;
  // On paper the inks multiply; on black they sit on top
  col = mix(col * mix(vec3(1.0), TAN, tan_), mix(col, TAN, tan_), uNight);
  float peach = plate(uv - uOff[1], 0.5, uInk.y).x;
  // On paper the inks multiply; on black they sit on top
  col = mix(col * mix(vec3(1.0), PEACH, peach), mix(col, PEACH, peach), uNight);
  float red = plate(uv - uOff[2], 0.5, uInk.z).x;
  // On paper the inks multiply; on black they sit on top
  col = mix(col * mix(vec3(1.0), RED, red), mix(col, RED, red), uNight);
  a = max(tan_, max(peach, red));

  vec2 front = plate(uv, 0.47, uInk.w);
  // The front figure stays a positive in both prints; reversed it reads as a
  // photo negative. At night the suit simply melts into the black sheet.
  col = mix(col, PAPER, front.y);
  col = mix(col, INK, front.x);
  a = max(a, front.y);

  // Uneven ink
  col += (noise(gl_FragCoord.xy * 0.9) - 0.5) * 0.035 * a;
  gl_FragColor = vec4(col * a, a);
}
`;

// Resting arrangement, in figure widths. Order matches the shader: tan, peach, red.
const BASE: [number, number][] = [
  [-0.19, 0.0],
  [0.4, 0.0],
  [0.2, 0.0],
];
const FOLLOW = [-0.9, 2.0, 1.0];
const STIFFNESS = [38, 30, 70];
const DAMPING = [9, 7, 13];
// Seconds before each plate prints on load: tan, peach, red, black
const PASS_DELAY = [0.75, 0.5, 0.25, 0];

function figureBox(w: number, h: number): [number, number, number] {
  const narrow = w < 768 * (window.devicePixelRatio || 1);
  const size = narrow ? Math.min(h * 0.6, w * 0.8) : Math.min(h * 0.96, w * 0.5);
  const center = narrow ? w * 0.42 : w * 0.56;
  return [center - size / 2, 0, size];
}

interface Hole {
  id: number;
  x: number;
  y: number;
  size: number;
  shape: string;
  cracks: string;
}

const MAX_HOLES = 6;

/** A ragged punch-through: an uneven blot plus a few hairline tears. */
function makeHole(id: number, x: number, y: number): Hole {
  const points: string[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 26 + Math.random() * 16 - (i % 2) * 6;
    points.push(`${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`);
  }
  let cracks = "";
  for (let i = 0; i < 5; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 44 + Math.random() * 6;
    cracks += `M${50 + Math.cos(a) * 30},${50 + Math.sin(a) * 30}L${50 + Math.cos(a + 0.12) * r},${50 + Math.sin(a + 0.12) * r}`;
  }
  return { id, x, y, size: 44 + Math.random() * 26, shape: points.join(" "), cracks };
}

export function PosterFigure({
  src,
  labels,
}: {
  src: string;
  labels: { tilt: string; shots: string };
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const [holes, setHoles] = useState<Hole[]>([]);
  const [askTilt, setAskTilt] = useState(false);
  const holeId = useRef(0);

  useEffect(() => {
    // Only phones and tablets have a tilt worth asking for
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    if (tiltNeedsPermission()) {
      const raf = requestAnimationFrame(() => setAskTilt(true));
      return () => cancelAnimationFrame(raf);
    }
    attachTilt();
  }, []);

  // Six shots, then the sheet is replaced
  useEffect(() => {
    if (holes.length < MAX_HOLES) return;
    const timer = setTimeout(() => setHoles([]), 2600);
    return () => clearTimeout(timer);
  }, [holes.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const failed = () => useStage.setState({ figureReady: true });
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true });
    if (!gl) return failed();

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return failed();
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uFig = gl.getUniformLocation(program, "uFig");
    const uOff = gl.getUniformLocation(program, "uOff");
    const uInk = gl.getUniformLocation(program, "uInk");
    const uNight = gl.getUniformLocation(program, "uNight");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = BASE.map(([x, y]) => [reduced ? x : 0, y]);
    const vel = BASE.map(() => [0, 0]);
    const pointer = { x: 0, y: 0 };
    let visible = true;
    let ready = false;
    let raf = 0;
    const ink = [0, 0, 0, 0];
    let startedAt = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const draw = (now: number) => {
      raf = 0;
      if (!ready || !useStage.getState().revealed) return;
      if (!startedAt) startedAt = now;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const t = (now - startedAt) / 1000;

      resize();
      const tilt = useStage.getState().tilt;
      const aim = tilt ? { x: tilt.x * 1.6, y: -tilt.y * 1.6 } : pointer;
      const spread = 1 + Math.min(2, window.scrollY / window.innerHeight) * 1.6;
      let moving = false;
      for (let i = 0; i < 3; i++) {
        const tx = BASE[i][0] * spread + aim.x * 0.07 * FOLLOW[i];
        const ty = BASE[i][1] + aim.y * 0.035 * FOLLOW[i];
        if (reduced) {
          pos[i] = [BASE[i][0], BASE[i][1]];
          continue;
        }
        vel[i][0] += ((tx - pos[i][0]) * STIFFNESS[i] - vel[i][0] * DAMPING[i]) * dt;
        vel[i][1] += ((ty - pos[i][1]) * STIFFNESS[i] - vel[i][1] * DAMPING[i]) * dt;
        pos[i][0] += vel[i][0] * dt;
        pos[i][1] += vel[i][1] * dt;
        if (Math.abs(vel[i][0]) + Math.abs(vel[i][1]) > 0.0005) moving = true;
      }

      // The four plates print one after another on load
      for (let i = 0; i < 4; i++) {
        ink[i] = reduced ? 1 : Math.min(1, Math.max(0, (t - PASS_DELAY[i]) / 0.55));
        if (ink[i] < 1) moving = true;
      }
      gl.uniform3fv(uFig, figureBox(canvas.width, canvas.height));
      gl.uniform2fv(uOff, pos.flat());
      gl.uniform1f(uNight, useStage.getState().night ? 1 : 0);
      gl.uniform4f(uInk, ink[0], ink[1], ink[2], ink[3]);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (visible && moving) schedule();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const image = new Image();
    image.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
      setLive(true);
      useStage.setState({ figureReady: true });
      schedule();
    };
    image.onerror = failed;
    image.src = src;
    const unsubscribe = useStage.subscribe(schedule);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.y = Math.max(-1.5, Math.min(1.5, pointer.y));
      schedule();
    };
    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientY > rect.top && e.clientY < rect.bottom && e.clientX < rect.right;
      if (!inside || (e.target as Element).closest("a, button")) return;
      setHoles((prev) =>
        prev.length >= MAX_HOLES
          ? prev
          : [
              ...prev,
              makeHole(++holeId.current, e.clientX - rect.left, e.clientY - rect.top),
            ],
      );
      if (reduced) return;
      // Recoil: every plate jumps away from the figure, then springs back
      for (let i = 0; i < 3; i++) {
        vel[i][0] += Math.sign(BASE[i][0]) * (1.6 + i * 0.5);
        vel[i][1] += 0.5 - i * 0.2;
      }
      schedule();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    observer.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(raf);
      unsubscribe();
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [src]);

  return (
    <>
      {/* Shown until WebGL takes over, and kept if it never does */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        aria-hidden
        className={`absolute bottom-0 left-[42%] h-3/5 max-w-none -translate-x-1/2 contrast-[8] grayscale md:left-[56%] md:h-[96%] ${
          live ? "hidden" : ""
        }`}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
      />
      {holes.map((hole) => (
        <svg
          key={hole.id}
          aria-hidden
          viewBox="0 0 100 100"
          className="punch pointer-events-none absolute z-20"
          style={{
            left: hole.x - hole.size / 2,
            top: hole.y - hole.size / 2,
            width: hole.size,
            height: hole.size,
          }}
        >
          <path d={hole.cracks} stroke="var(--color-ink)" strokeWidth="1.2" />
          <polygon points={hole.shape} fill="var(--color-ink)" />
        </svg>
      ))}
      {holes.length >= MAX_HOLES && (
        <p className="tagline punch absolute bottom-4 right-5 z-20 bg-ink px-3 py-1.5 text-lg text-paper sm:right-8">
          {labels.shots}
        </p>
      )}
      {askTilt && (
        <button
          type="button"
          onClick={async () => {
            await requestTilt();
            setAskTilt(false);
          }}
          className="absolute right-5 top-8 z-20 border-2 border-ink bg-paper px-3 py-1.5 text-xs font-extrabold uppercase tracking-widest"
        >
          {labels.tilt}
        </button>
      )}
    </>
  );
}
