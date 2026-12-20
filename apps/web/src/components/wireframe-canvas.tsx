"use client";

import { useEffect, useRef } from "react";

export function WireframeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let start = performance.now();

    function getTokens() {
      const style = getComputedStyle(document.documentElement);
      return {
        line: style.getPropertyValue("--hero-line").trim() || "rgba(240, 237, 230, 0.14)",
        node: style.getPropertyValue("--hero-node").trim() || "rgba(240, 237, 230, 0.55)",
        accent: style.getPropertyValue("--hero-accent").trim() || "rgba(240, 237, 230, 0.9)",
      };
    }

    function draw(now: number) {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const { line, node, accent } = getTokens();
      const t = reducedMotion ? 0.6 : (now - start) * 0.0008;

      const cols = 15;
      const rows = 11;
      const points: Array<Array<{ x: number; y: number; z: number }>> = [];

      for (let r = 0; r < rows; r += 1) {
        const rowPts: Array<{ x: number; y: number; z: number }> = [];
        const v = (r / (rows - 1)) * 2 - 1;
        for (let c = 0; c < cols; c += 1) {
          const u = (c / (cols - 1)) * 2 - 1;
          const dist = Math.sqrt(u * u + v * v);
          const wave =
            Math.cos(dist * 3.1 - t * 1.4) * Math.exp(-dist * 1.35) * 0.42 +
            Math.sin(u * 2.2 + t * 0.7) * 0.06;

          const perspective = 1 / (2.35 - v * 0.7);
          const px = width * 0.5 + u * width * 0.42 * perspective * 1.8;
          const py = height * 0.56 + (v * 0.34 - wave * 0.48) * height * perspective * 1.75;
          rowPts.push({ x: px, y: py, z: wave });
        }
        points.push(rowPts);
      }

      ctx.lineWidth = 1;
      ctx.strokeStyle = line;

      for (let r = 0; r < rows; r += 1) {
        ctx.beginPath();
        for (let c = 0; c < cols; c += 1) {
          const p = points[r][c];
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      for (let c = 0; c < cols; c += 1) {
        ctx.beginPath();
        for (let r = 0; r < rows; r += 1) {
          const p = points[r][c];
          if (r === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const p = points[r][c];
          ctx.fillStyle = p.z > 0.16 ? accent : node;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.z > 0.16 ? 2 : 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    }

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-[260px] w-full sm:h-[340px]"
      style={{
        maskImage:
          "radial-gradient(ellipse 80% 76% at 50% 52%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 80% 76% at 50% 52%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)",
      }}
    />
  );
}
