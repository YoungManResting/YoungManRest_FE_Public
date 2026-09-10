"use client";

import { useEffect, useRef } from "react";

const PARTICLE_COUNT = 2200;
const SEED_STRIDE = 4;
const MAX_PIXEL_RATIO = 2;

const VERTEX_SHADER_SOURCE = `
attribute vec4 aSeed;

uniform float uTime;
uniform float uAspect;
uniform float uPixelRatio;

varying float vAlpha;
varying float vTint;

void main() {
  float depth = 0.2 + aSeed.z * 0.8;
  float rise = 0.014 + aSeed.z * 0.05;
  float y = fract(aSeed.y + uTime * rise);
  float sway = sin(uTime * 0.32 + aSeed.w * 6.2831853) * 0.05 * depth / uAspect;
  float x = fract(aSeed.x + sway);

  gl_Position = vec4(x * 2.0 - 1.0, y * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = (0.9 + depth * 3.2) * uPixelRatio;

  float fadeIn = smoothstep(0.0, 0.22, y);
  float fadeOut = 1.0 - smoothstep(0.7, 1.0, y);
  float twinkle = 0.68 + 0.32 * sin(uTime * 1.45 + aSeed.w * 12.566371);

  vAlpha = depth * fadeIn * fadeOut * twinkle;
  vTint = aSeed.w;
}
`;

const FRAGMENT_SHADER_SOURCE = `
precision mediump float;

varying float vAlpha;
varying float vTint;

void main() {
  float dist = length(gl_PointCoord - vec2(0.5));
  if (dist > 0.5) discard;

  float core = smoothstep(0.5, 0.0, dist);
  vec3 azure = vec3(0.24, 0.53, 0.98);
  vec3 mist = vec3(0.88, 0.94, 1.0);
  vec3 color = mix(azure, mist, vTint * vTint);

  gl_FragColor = vec4(color, core * core * vAlpha * 0.85);
}
`;

function createSeedBuffer(): Float32Array {
  const seeds = new Float32Array(PARTICLE_COUNT * SEED_STRIDE);

  for (let index = 0; index < seeds.length; index += 1) {
    seeds[index] = Math.random();
  }

  return seeds;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;

  gl.deleteShader(shader);
  return null;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vertexShader = compileShader(
    gl,
    gl.VERTEX_SHADER,
    VERTEX_SHADER_SOURCE,
  );
  const fragmentShader = compileShader(
    gl,
    gl.FRAGMENT_SHADER,
    FRAGMENT_SHADER_SOURCE,
  );
  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;

  gl.deleteProgram(program);
  return null;
}

export function MandalartParticleField({
  className,
}: Readonly<{ className?: string }>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const program = createProgram(gl);
    const seedBuffer = gl.createBuffer();
    if (!program || !seedBuffer) return;

    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, createSeedBuffer(), gl.STATIC_DRAW);

    const seedLocation = gl.getAttribLocation(program, "aSeed");
    const timeLocation = gl.getUniformLocation(program, "uTime");
    const aspectLocation = gl.getUniformLocation(program, "uAspect");
    const pixelRatioLocation = gl.getUniformLocation(program, "uPixelRatio");

    gl.useProgram(program);
    gl.enableVertexAttribArray(seedLocation);
    gl.vertexAttribPointer(seedLocation, SEED_STRIDE, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    let pixelRatio = 1;
    let aspect = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const cssWidth = Math.max(1, Math.round(rect.width));
      const cssHeight = Math.max(1, Math.round(rect.height));
      pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      aspect = cssWidth / cssHeight;

      const drawWidth = Math.round(cssWidth * pixelRatio);
      const drawHeight = Math.round(cssHeight * pixelRatio);
      if (canvas.width !== drawWidth || canvas.height !== drawHeight) {
        canvas.width = drawWidth;
        canvas.height = drawHeight;
      }
      gl.viewport(0, 0, drawWidth, drawHeight);
    };

    const draw = (elapsedSeconds: number) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(timeLocation, elapsedSeconds);
      gl.uniform1f(aspectLocation, aspect);
      gl.uniform1f(pixelRatioLocation, pixelRatio);
      gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);
    };

    resize();

    const prefersReducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) draw(0);
    });
    resizeObserver.observe(canvas);

    if (prefersReducedMotion) {
      draw(0);
      return () => {
        resizeObserver.disconnect();
        gl.deleteBuffer(seedBuffer);
        gl.deleteProgram(program);
      };
    }

    let frameId = 0;
    let startTimestamp = 0;
    let elapsedSeconds = 0;
    let isOnScreen = true;

    const renderFrame = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      elapsedSeconds = (timestamp - startTimestamp) / 1000;
      draw(elapsedSeconds);
      frameId = window.requestAnimationFrame(renderFrame);
    };

    const play = () => {
      if (frameId || !isOnScreen || document.hidden) return;

      startTimestamp = 0;
      const resumeFrom = elapsedSeconds;
      frameId = window.requestAnimationFrame((timestamp) => {
        startTimestamp = timestamp - resumeFrom * 1000;
        renderFrame(timestamp);
      });
    };

    const pause = () => {
      if (!frameId) return;

      window.cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const intersectionObserver = new IntersectionObserver((entries) => {
      isOnScreen = entries.some((entry) => entry.isIntersecting);
      if (isOnScreen) play();
      else pause();
    });
    intersectionObserver.observe(canvas);

    const handleVisibilityChange = () => {
      if (document.hidden) pause();
      else play();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    play();

    return () => {
      pause();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      gl.deleteBuffer(seedBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
