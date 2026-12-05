import { useEffect, useRef } from "react";

/** Strands of dots twisting into a lens shape; colour follows the --teal token. */
export function DotWave({ className = "", strands = 24, speed = 0.00035 }: { className?: string; strands?: number; speed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      const color = getComputedStyle(canvas).getPropertyValue("--teal").trim() || "#7fc8ff";
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      const cy = h / 2;
      const amp = h * 0.42;
      const phase = t * speed;
      for (let s = 0; s < strands; s++) {
        const offset = (s / strands) * Math.PI;
        for (let x = 0; x <= w; x += 5) {
          const u = x / w;
          const env = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 1.4);
          const a = phase + offset + u * 2.2;
          const y = cy + Math.sin(a) * amp * env;
          const depth = (Math.cos(a) + 1) / 2;
          ctx.globalAlpha = (0.16 + depth * 0.74) * (0.3 + env * 0.7);
          const r = 0.8 + depth * 1.2;
          ctx.fillRect(x, y, r, r);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });
    ro.observe(canvas);
    if (still) draw(0);
    else raf = requestAnimationFrame(loop);

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [strands, speed]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block h-full w-full ${className}`} />;
}
