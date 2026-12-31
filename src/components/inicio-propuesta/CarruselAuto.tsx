'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Lista deslizable que avanza sola (una tarjeta cada pocos segundos) mientras nadie la toca.
 * Si la persona la toca, la desliza, pasa el mouse o usa el teclado, se detiene y
 * vuelve a avanzar sola después de un rato sin interacción. Solo actúa cuando la lista
 * se puede deslizar (en computador las tarjetas están en cuadrícula) y está a la vista.
 */
export function CarruselAuto({
  children,
  className,
  label,
  intervalo = 4500,
  pausa = 9000,
}: {
  children: ReactNode;
  className?: string;
  label: string;
  intervalo?: number;
  pausa?: number;
}) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let visible = false;
    let pausedUntil = 0;
    const pause = () => {
      pausedUntil = Date.now() + pausa;
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 });
    io.observe(el);

    const tick = () => {
      if (!visible || document.hidden || Date.now() < pausedUntil) return;
      if (el.scrollWidth <= el.clientWidth + 4) return; // cuadrícula: no hay nada que deslizar
      const items = Array.from(el.children) as HTMLElement[];
      const start = el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).scrollPaddingLeft || '0');
      const next = items.find((it) => it.getBoundingClientRect().left > start + 8);
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
      if (!next || atEnd) el.scrollTo({ left: 0, behavior: 'smooth' });
      else el.scrollTo({ left: el.scrollLeft + next.getBoundingClientRect().left - start, behavior: 'smooth' });
    };
    const id = window.setInterval(tick, intervalo);

    const events = ['pointerdown', 'touchstart', 'wheel', 'mouseenter', 'focusin', 'keydown'] as const;
    events.forEach((ev) => el.addEventListener(ev, pause, { passive: true }));

    return () => {
      window.clearInterval(id);
      io.disconnect();
      events.forEach((ev) => el.removeEventListener(ev, pause));
    };
  }, [intervalo, pausa]);

  return (
    <ul ref={ref} className={className} aria-label={label}>
      {children}
    </ul>
  );
}
