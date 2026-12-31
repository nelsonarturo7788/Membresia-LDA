import Link from 'next/link';
import { Reveal } from '../ui/Reveal';
import { Icon } from '../ui/Icon';
import { EPAYCO_PLAN_URL, MEMBERSHIP_PRICE_LABEL } from '@/lib/membership';

const LOGO_COLORS = ['#12a04a', '#8dc42a', '#eeab52', '#ec6f31', '#e8363b', '#d6006f', '#b0106a', '#2b93d1', '#133a73'];

/** Beneficios de la membresía, tal como vienen en el boceto. */
const MEMBERSHIP_POINTS = [
  'Curso para trabajar el tinnitus, acúfeno o zumbido en el oído relacionado con la ansiedad.',
  'Sesiones en vivo conmigo una vez por semana.',
];

/**
 * Fotos de la videollamada (formato 16:10, igual que la pantalla). Se alternan con
 * un fundido suave y un leve acercamiento, como si fuera la misma llamada.
 */
const CALL_CSS = `
.lp-call img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; animation: lp-call-zoom 14s ease-in-out infinite alternate; }
.lp-call .b { opacity: 0; animation: lp-call-fade 14s ease-in-out infinite, lp-call-zoom 14s ease-in-out infinite alternate-reverse; }
@keyframes lp-call-fade { 0%, 42% { opacity: 0; } 50%, 92% { opacity: 1; } 100% { opacity: 0; } }
@keyframes lp-call-zoom { from { transform: scale(1); } to { transform: scale(1.06); } }
@media (prefers-reduced-motion: reduce) { .lp-call img { animation: none; } .lp-call .b { animation: none; opacity: 0; } }
`;

/** Portátil con una videollamada: dibujado con CSS y una foto real del equipo. */
function VideoCall() {
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      {/* Pantalla */}
      <div className="rounded-t-[1.4rem] bg-[#16243a] p-2.5 pb-3 shadow-[0_30px_70px_rgba(11,31,58,0.22)] sm:p-3">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[0.9rem] bg-[#dfe7ee]">
          <style dangerouslySetInnerHTML={{ __html: CALL_CSS }} />
          <div
            role="img"
            aria-label="Ingrid Argüello y Nelson Arturo, psicólogos de Libre de Ansiedad, en sesiones online"
            className="lp-call absolute inset-0"
          >
            <img src="/inicio-propuesta/videollamada-ingrid.webp" alt="" width={1280} height={800} />
            <img src="/inicio-propuesta/videollamada-nelson.webp" alt="" width={1280} height={800} className="b" loading="lazy" />
          </div>
          {/* Indicador de sesión en vivo */}
          <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4ade80] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22c55e]" />
            </span>
            Sesión online
          </span>
          {/* Recuadro "tú" */}
          <span className="absolute bottom-3 right-3 flex h-[26%] w-[22%] items-center justify-center rounded-lg border-2 border-white/80 bg-[#c9d8e6] text-[#7b8fa6] shadow-lg">
            <Icon name="user" className="h-1/2 w-1/2" />
          </span>
          {/* Controles de la llamada */}
          <span className="absolute bottom-3 left-3 flex gap-1.5">
            <span className="h-4 w-4 rounded-full bg-white/85 sm:h-5 sm:w-5" />
            <span className="h-4 w-4 rounded-full bg-[#e8363b] sm:h-5 sm:w-5" />
            <span className="h-4 w-4 rounded-full bg-white/85 sm:h-5 sm:w-5" />
          </span>
        </div>
      </div>
      {/* Base del portátil */}
      <div className="mx-[-4%] h-3.5 rounded-b-[1rem] bg-[linear-gradient(180deg,#c7d1dc,#a9b5c3)] shadow-[0_14px_30px_rgba(11,31,58,0.15)]" />
      <div className="mx-auto h-1.5 w-1/4 rounded-b-full bg-[#9aa7b6]" />
    </div>
  );
}

/** Icono del boceto: persona en una pantalla con cámara. */
function MembershipIcon() {
  return (
    <svg viewBox="0 0 64 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-16" aria-hidden="true">
      <rect x="6" y="4" width="44" height="30" rx="3" />
      <path d="M2 42h52" />
      <circle cx="28" cy="16" r="5" />
      <path d="M19 30c1.5-5 5-7.5 9-7.5s7.5 2.5 9 7.5" />
      <rect x="44" y="2" width="14" height="10" rx="2" fill="currentColor" stroke="none" />
      <path d="M58 5l5-3v10l-5-3z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * "¿Qué hacemos?" (boceto de Nicolás): psicología en línea + tarjeta de la membresía.
 * Celular: todo en una columna. Computador: la videollamada a la izquierda y la membresía a la derecha.
 */
export function QueHacemos() {
  return (
    <section id="que-hacemos" className="scroll-mt-24 px-5 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-[1240px]">
        <Reveal>
          <h2 className="font-display text-[2.4rem] leading-[1.05] text-ink sm:text-5xl lg:text-[3.2rem]">¿Qué hacemos?</h2>
          <p className="mt-3 max-w-xl text-xl leading-snug text-body sm:text-2xl">Psicología en línea desde cualquier parte del mundo.</p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal delay={80}>
            <VideoCall />
            <p className="mt-6 text-lg leading-relaxed text-ink sm:text-xl">
              Sesiones en tu casa, en tu trabajo o desde tu auto estacionado.
            </p>
            <a
              href="#terapia"
              className="group mt-3 inline-flex items-center gap-2 text-lg font-semibold text-calm hover:text-[#0e8a3f]"
            >
              Hablar con un psicólogo
              <Icon name="arrow-right" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </a>
          </Reveal>

          <Reveal delay={160}>
            <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_rgba(11,31,58,0.12)]">
              <div className="flex h-1.5" aria-hidden="true">
                {LOGO_COLORS.map((c) => (
                  <span key={c} className="flex-1" style={{ backgroundColor: c }} />
                ))}
              </div>
              <div className="p-7 sm:p-10">
                <span className="text-calm">
                  <MembershipIcon />
                </span>
                <h3 className="mt-5 font-display text-[1.75rem] leading-tight text-ink sm:text-[2.1rem]">Membresía Libre de Ansiedad</h3>
                <p className="mt-2 text-lg leading-snug text-body sm:text-xl">Un programa para superar tu ansiedad paso a paso.</p>

                <ul className="mt-7 space-y-4">
                  {MEMBERSHIP_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-lg leading-snug text-ink">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-calm text-white">
                        <Icon name="check" className="h-4 w-4" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>

                <Link
                  href={EPAYCO_PLAN_URL}
                  className="group mt-8 flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-calm px-4 text-base sm:text-lg font-semibold text-white shadow-[0_12px_30px_rgba(18,160,74,0.25)] transition-colors hover:bg-[#0e8a3f]"
                >
                  Quiero ser Libre de Ansiedad
                  <Icon name="arrow-right" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <p className="mt-3 text-center text-base text-body">
                  {MEMBERSHIP_PRICE_LABEL} al mes · cancelas cuando quieras
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
