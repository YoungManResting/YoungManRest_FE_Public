"use client";

import { useEffect, useRef } from "react";

type Star = {
  baseOpacity: number;
  phase: number;
  radius: number;
  x: number;
  y: number;
};

const GRID_SIZE = 9;
const FRAME_INTERVAL = 1000 / 24;
const MAX_PIXEL_RATIO = 1.5;

function createStars(width: number, height: number) {
  const stars: Star[] = [];
  const cellSize = Math.min(width, height) / 13;
  const originX = (width - cellSize * GRID_SIZE) / 2;
  const originY = height * 0.54 - (cellSize * GRID_SIZE) / 2;

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let column = 0; column < GRID_SIZE; column += 1) {
      const cellX = originX + column * cellSize;
      const cellY = originY + row * cellSize;
      const distance = Math.hypot(column - 4, row - 4);
      const isCenter = column === 4 && row === 4;
      const starCount = isCenter ? 18 : 9 + ((row + column) % 4);

      for (let index = 0; index < starCount; index += 1) {
        const sequence = (row * GRID_SIZE + column) * 19 + index * 11;
        const randomX = (Math.sin(sequence * 12.9898) + 1) / 2;
        const randomY = (Math.sin(sequence * 78.233) + 1) / 2;
        const randomSize = (Math.sin(sequence * 31.416) + 1) / 2;

        stars.push({
          x: cellX + cellSize * (0.16 + randomX * 0.68),
          y: cellY + cellSize * (0.16 + randomY * 0.68),
          radius: 0.9 + randomSize * (isCenter ? 1.45 : 1.05),
          baseOpacity: (0.34 + randomSize * 0.42) * (1 - distance * 0.04),
          phase: sequence * 0.41,
        });
      }
    }
  }

  return { cellSize, originX, originY, stars };
}

/** 점멸하는 별들로 9×9 만다라트 구조를 그리는 히어로 배경. */
export function MandalartNightSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let animationFrame = 0;
    let lastFrameTime = 0;
    let scene: ReturnType<typeof createStars> | null = null;
    let glow: CanvasGradient | null = null;
    let pageVisible = !document.hidden;
    let inViewport = true;
    let viewHeight = 0;
    let viewWidth = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      viewWidth = bounds.width;
      viewHeight = bounds.height;
      canvas.width = Math.round(viewWidth * pixelRatio);
      canvas.height = Math.round(viewHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      scene = createStars(viewWidth, viewHeight);
      glow = context.createRadialGradient(
        viewWidth / 2,
        viewHeight * 0.55,
        0,
        viewWidth / 2,
        viewHeight * 0.55,
        Math.min(viewWidth, viewHeight) * 0.56,
      );
      glow.addColorStop(0, "rgba(39, 105, 255, 0.13)");
      glow.addColorStop(0.45, "rgba(39, 105, 255, 0.035)");
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    };

    const draw = (time: number) => {
      if (!scene || !glow) return;
      const { cellSize, originX, originY, stars } = scene;
      const elapsed = time / 1000;

      context.clearRect(0, 0, viewWidth, viewHeight);
      context.fillStyle = glow;
      context.fillRect(0, 0, viewWidth, viewHeight);

      context.strokeStyle = "rgba(130, 162, 255, 0.11)";
      context.lineWidth = 1;
      for (let index = 0; index <= GRID_SIZE; index += 1) {
        context.globalAlpha = index % 3 === 0 ? 0.9 : 0.45;
        context.beginPath();
        context.moveTo(originX + index * cellSize, originY);
        context.lineTo(originX + index * cellSize, originY + cellSize * GRID_SIZE);
        context.moveTo(originX, originY + index * cellSize);
        context.lineTo(originX + cellSize * GRID_SIZE, originY + index * cellSize);
        context.stroke();
      }

      context.globalCompositeOperation = "lighter";
      context.fillStyle = "#9abdff";
      for (const star of stars) {
        const twinkle = 0.48 + Math.sin(elapsed * 1.4 + star.phase) * 0.3;
        context.globalAlpha = star.baseOpacity * twinkle;
        context.fillRect(
          star.x - star.radius / 2,
          star.y - star.radius / 2,
          star.radius,
          star.radius,
        );
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = "source-over";
    };

    const shouldAnimate = () =>
      !reducedMotion.matches && pageVisible && inViewport;

    const paint = (time: number) => {
      if (!shouldAnimate()) return;
      if (time - lastFrameTime >= FRAME_INTERVAL) {
        lastFrameTime = time;
        draw(time);
      }
      animationFrame = window.requestAnimationFrame(paint);
    };

    const start = () => {
      window.cancelAnimationFrame(animationFrame);
      lastFrameTime = 0;
      if (shouldAnimate()) animationFrame = window.requestAnimationFrame(paint);
    };

    const updatePageVisibility = () => {
      pageVisible = !document.hidden;
      start();
    };
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      start();
    });
    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });

    resize();
    draw(performance.now());
    visibilityObserver.observe(canvas);
    resizeObserver.observe(canvas);
    reducedMotion.addEventListener("change", start);
    document.addEventListener("visibilitychange", updatePageVisibility);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      reducedMotion.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", updatePageVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />;
}
