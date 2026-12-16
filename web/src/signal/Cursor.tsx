import { useEffect, useRef } from 'react';
import { signal } from './engine';

/**
 * A measurement probe instead of a pointer. Crosshair, live coordinates and a
 * contextual label read from `data-cursor` on whatever is underneath.
 *
 * Only mounts for precise pointers; touch devices keep their native behaviour.
 */
export default function Cursor() {
  const probeRef = useRef<HTMLDivElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    if (!fine.matches) return;

    const root = document.documentElement;
    const probe = probeRef.current;
    const coord = coordRef.current;
    const label = labelRef.current;
    if (!probe || !coord || !label) return;

    root.classList.add('probe-on');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let frame = 0;
    let visible = false;
    let text = '';

    const render = () => {
      const k = 0.28;
      x += (targetX - x) * k;
      y += (targetY - y) * k;
      probe.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      const next = `${String(Math.round(x)).padStart(4, '0')} / ${String(Math.round(y)).padStart(4, '0')}`;
      if (coord.textContent !== next) coord.textContent = next;
      frame = window.requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      signal.pointerX = event.clientX;
      signal.pointerY = event.clientY;
      signal.pointerActive = true;

      if (!visible) {
        visible = true;
        x = targetX;
        y = targetY;
        probe.classList.add('is-live');
      }

      const hit = (event.target as Element | null)?.closest?.('[data-cursor]');
      const nextText = hit ? (hit.getAttribute('data-cursor') ?? '') : '';
      if (nextText !== text) {
        text = nextText;
        label.textContent = text;
        probe.classList.toggle('has-label', Boolean(text));
      }
      const interactive = (event.target as Element | null)?.closest?.(
        'a, button, input, textarea, select, [data-cursor]',
      );
      probe.classList.toggle('is-hot', Boolean(interactive));
      signal.focus.strength = interactive ? 1 : 0;
      signal.focus.x = event.clientX;
      signal.focus.y = event.clientY;
    };

    const onLeave = () => {
      visible = false;
      signal.pointerActive = false;
      probe.classList.remove('is-live');
    };

    const onDown = () => probe.classList.add('is-down');
    const onUp = () => probe.classList.remove('is-down');

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      root.classList.remove('probe-on');
    };
  }, []);

  return (
    <div className="probe" ref={probeRef} aria-hidden="true">
      <span className="probe-h" />
      <span className="probe-v" />
      <span className="probe-dot" />
      <span className="probe-readout mono">
        <span ref={coordRef}>0000 / 0000</span>
        <span className="probe-label" ref={labelRef} />
      </span>
    </div>
  );
}
