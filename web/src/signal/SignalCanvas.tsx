import { useEffect, useRef } from 'react';
import { MODES, envelope, lerpShape, signal, wave, type ModeShape } from './engine';

const INK = {
  dark: {
    trace: (a: number) => `rgba(240, 240, 238, ${a})`,
    grid: 'rgba(240, 240, 238, 0.055)',
    axis: 'rgba(240, 240, 238, 0.12)',
    signal: (a: number) => `rgba(255, 77, 46, ${a})`,
  },
  light: {
    trace: (a: number) => `rgba(16, 17, 20, ${a})`,
    grid: 'rgba(16, 17, 20, 0.06)',
    axis: 'rgba(16, 17, 20, 0.14)',
    signal: (a: number) => `rgba(200, 50, 26, ${a})`,
  },
};

/**
 * A fixed 2D oscilloscope behind the whole site. No React state is touched per
 * frame: the loop reads the mutable engine store and paints directly.
 */
export default function SignalCanvas({ reduced }: { reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let last = 0;
    let shape: ModeShape = { ...MODES[signal.target] };
    let lastTarget = signal.target;
    let sweep = -1;
    let running = true;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number, step: number) => {
      const ink = INK[signal.theme];
      const now = time / 1000;
      const cy = height * 0.55;

      ctx.clearRect(0, 0, width, height);

      // Edge scale: small ticks along the top and bottom of the field.
      ctx.strokeStyle = ink.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const tick = 72;
      for (let x = 0; x <= width; x += tick) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, 7);
        ctx.moveTo(x + 0.5, height);
        ctx.lineTo(x + 0.5, height - 7);
      }
      for (let y = 0; y <= height; y += tick) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(6, y + 0.5);
        ctx.moveTo(width, y + 0.5);
        ctx.lineTo(width - 6, y + 0.5);
      }
      ctx.stroke();

      // Centre axis.
      ctx.strokeStyle = ink.axis;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(cy) + 0.5);
      ctx.lineTo(width, Math.round(cy) + 0.5);
      ctx.stroke();

      const traces = Math.max(2, Math.min(30, Math.round(shape.traces)));
      const energy =
        1 +
        Math.min(0.55, Math.abs(signal.velocity) * 0.0022) +
        (signal.pointerActive ? 0.12 : 0);

      for (let i = 0; i < traces; i += 1) {
        const spread = traces === 1 ? 0 : (i / (traces - 1)) * 2 - 1;
        const offset = spread * height * 0.29;
        const phase = spread * shape.skew * 2.6;
        const alpha = 0.03 + 0.1 * (1 - Math.abs(spread) * 0.75);
        const span = shape.amp * height * 0.5 * energy;

        ctx.strokeStyle = ink.trace(alpha);
        ctx.lineWidth = i === Math.floor(traces / 2) ? 1.1 : 1;
        ctx.beginPath();

        for (let x = 0; x <= width + step; x += step) {
          const nx = x / width;
          const swell = 0.28 + 0.72 * envelope(nx, now);
          let focus = 0;
          if (signal.pointerActive) {
            const dx = (x - signal.pointerX) / 150;
            focus = Math.exp(-dx * dx) * 0.85;
          }
          const y = cy + offset + wave(x, now, shape, phase) * span * swell;
          const push = signal.pointerActive
            ? Math.exp(-(((x - signal.pointerX) / 90) ** 2)) * (signal.pointerY - cy) * 0.035
            : 0;
          const py = y + push + focus * Math.sin(x * 0.05 + now * 2) * 4;
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();
      }

      // Trigger sweep after a channel change: one vertical pass of the beam.
      if (sweep >= 0) {
        const age = time - sweep;
        if (age > 900) {
          sweep = -1;
        } else {
          const x = (age / 900) * width;
          const fade = 1 - age / 900;
          ctx.fillStyle = ink.signal(0.5 * fade);
          ctx.fillRect(x, 0, 1, height);
          ctx.fillStyle = ink.signal(0.06 * fade);
          ctx.fillRect(x - 30, 0, 30, height);
        }
      }
    };

    const loop = (time: number) => {
      if (!running) return;
      const step = Math.max(2, Math.round(width / 260));
      const delta = last ? Math.min(64, time - last) : 16;
      last = time;
      // Exponential easing toward the target channel, frame-rate independent.
      const k = 1 - Math.exp(-delta / 260);
      shape = lerpShape(shape, MODES[signal.target], k);
      if (signal.target !== lastTarget) {
        lastTarget = signal.target;
        sweep = time;
      }
      draw(time, step);
      frame = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      frame = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    if (reduced) {
      draw(0, 4);
    } else {
      frame = window.requestAnimationFrame(loop);
      document.addEventListener('visibilitychange', onVisibility);
    }

    window.addEventListener('resize', resize);
    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduced]);

  return <canvas ref={canvasRef} className="scope" aria-hidden="true" />;
}
