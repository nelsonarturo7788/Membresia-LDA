import type { CSSProperties } from 'react';
import Link from 'next/link';
import { Icon, type IconName } from '../ui/Icon';
import { EPAYCO_PLAN_URL } from '@/lib/membership';
import { TEAM } from '@/lib/team';
import { LOGO_SVG } from './logoSvg';

/** Retraso de la animación de cada elemento. */
const delay = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

/** Ideas clave del centro alrededor de Nelson (solo en computador). */
const FEATURES: { title: string; icon: IconName; color: string; pos: string }[] = [
  { title: 'Psicólogos especializados', icon: 'users', color: '#12a04a', pos: 'left-0 top-[22%]' },
  { title: 'Sesiones online', icon: 'home', color: '#2b93d1', pos: 'left-[5%] top-[38%]' },
  { title: 'Sin medicamentos', icon: 'heart', color: '#d6006f', pos: 'left-[1%] top-[54%]' },
  { title: 'A tu ritmo, desde casa', icon: 'calendar', color: '#eeab52', pos: 'left-[6%] top-[70%]' },
];

const CSS = `
@keyframes lp-up { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes lp-arrive {
  0% { opacity: 0; transform: translateX(70%); }
  60% { opacity: 1; }
  100% { opacity: 1; transform: none; }
}
@keyframes lp-pop { 0% { opacity: 0; transform: translateY(14px) scale(.9); } 100% { opacity: 1; transform: none; } }
.lp-up { animation: lp-up .8s cubic-bezier(.2,.8,.2,1) var(--d, 0s) both; }
.lp-arrive { animation: lp-arrive 1.3s cubic-bezier(.16,.84,.3,1) var(--d, 0s) both; }
.lp-pop { animation: lp-pop .7s cubic-bezier(.34,1.5,.5,1) var(--d, 0s) both; }
@media (prefers-reduced-motion: reduce) {
  .lp-up, .lp-arrive, .lp-pop { animation: none; }
}
`;

/**
 * Portada de la propuesta (boceto de Nicolás): "Supera la ansiedad sin medicinas".
 * En el celular: título y foto de Nelson. En el computador: logo animado y título
 * a la izquierda, y Nelson llegando desde la derecha con las ideas clave.
 */
export function HeroPropuesta() {
  return (
    <section id="hero-principal" className="relative overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* Cielo: claro arriba, azul en el centro, y se disuelve en el fondo de la página */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#f7f5f0_0%,#e3eef6_35%,#cfe3f2_62%,rgba(247,245,240,0)_100%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-1/3 h-[28rem] w-[28rem] rounded-full bg-[#e4dcf3] opacity-60 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-1/4 h-[30rem] w-[30rem] rounded-full bg-[#d6efe2] opacity-70 blur-3xl" />

      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-8 px-5 pb-6 pt-24 sm:px-6 lg:min-h-[92vh] lg:grid-cols-12 lg:gap-6 lg:px-10 lg:pb-12 lg:pt-28">
        {/* Izquierda: logo animado (computador) + título */}
        <div className="lg:col-span-6">
          <div className="hidden w-full max-w-[400px] lg:block" dangerouslySetInnerHTML={{ __html: LOGO_SVG }} />

          <h1
            className="lp-up font-display text-[2.25rem] leading-[1.06] tracking-[-0.02em] text-ink sm:text-6xl lg:mt-8 lg:text-[3.6rem]"
            style={delay(0.2)}
          >
            Supera la ansiedad{' '}
            <span className="block text-calm">sin medicinas ni sus efectos secundarios</span>
          </h1>

          <p className="lp-up mt-5 hidden max-w-xl text-xl leading-relaxed text-body lg:block" style={delay(0.45)}>
            Un equipo de psicólogos clínicos especializados en ansiedad, ataques de pánico y estrés, con terapia online
            1 a 1 y una membresía para avanzar desde casa.
          </p>

          <div className="lp-up mt-8 hidden gap-3 lg:flex" style={delay(0.6)}>
            <Link
              href={EPAYCO_PLAN_URL}
              className="group inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-calm px-6 text-base font-semibold text-white shadow-[0_12px_30px_rgba(18,160,74,0.28)] transition-colors hover:bg-[#0e8a3f]"
            >
              Quiero ser Libre de Ansiedad
              <Icon name="arrow-right" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#terapia"
              className="inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white/80 px-6 text-base font-semibold text-ink shadow-[0_8px_24px_rgba(11,31,58,0.08)] backdrop-blur transition-colors hover:bg-white"
            >
              <Icon name="chat" className="h-5 w-5 text-calm" />
              Hablar con un psicólogo
            </a>
          </div>

          <div className="lp-up mt-7 hidden items-center gap-3 lg:flex" style={delay(0.75)}>
            <span className="flex -space-x-2.5">
              {TEAM.map((m) => (
                <img key={m.id} src={m.photo} alt="" className="h-10 w-10 rounded-full border-2 border-white object-cover object-top" />
              ))}
            </span>
            <p className="text-base leading-snug text-body">
              <strong className="font-semibold text-ink">1000+ pacientes</strong> atendidos
              <span className="mx-1.5 text-ink/30">·</span>
              <Icon name="spark" className="mr-1 inline h-4 w-4 align-[-2px] text-sun" />
              <strong className="font-semibold text-ink">4.6/5</strong> de calificación
            </p>
          </div>
        </div>

        {/* Derecha: Nelson llega desde la derecha */}
        <div className="relative lg:col-span-6 lg:self-end">
          {/* Celular: foto en una tarjeta redondeada, como en el boceto */}
          <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(160deg,#dcebf6_0%,#c9e0f1_55%,#d9efe3_100%)] shadow-[0_24px_60px_rgba(11,31,58,0.12)] lg:hidden">
            <img
              alt="Psic. Nelson Arturo, fundador de Libre de Ansiedad"
              src="/inicio-propuesta/nelson-arturo.webp"
              width={655}
              height={864}
              className="lp-arrive relative mx-auto -mb-1 h-[340px] w-auto pt-5 sm:h-[420px]"
              style={delay(0.3)}
            />
            <span
              className="lp-pop absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/90 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-ink shadow-[0_10px_26px_rgba(11,31,58,0.14)] backdrop-blur"
              style={delay(1.1)}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d6006f1f] text-[#d6006f]">
                <Icon name="heart" className="h-4 w-4" />
              </span>
              Sin medicamentos
            </span>
          </div>

          {/* Computador: recorte a sangre con las ideas clave a la izquierda */}
          <div className="relative hidden lg:block">
            <div className="relative ml-auto mr-[-4%] w-full max-w-[400px]">
              <div aria-hidden="true" className="absolute inset-x-[10%] bottom-0 top-[16%] rounded-t-full bg-white/50 blur-2xl" />
              <img
                alt="Psic. Nelson Arturo, fundador de Libre de Ansiedad"
                src="/inicio-propuesta/nelson-arturo.webp"
                width={655}
                height={864}
                className="lp-arrive relative mx-auto w-full [mask-image:linear-gradient(180deg,#000_82%,transparent)]"
                style={delay(0.35)}
              />
            </div>
            <ul>
              {FEATURES.map((f, i) => (
                <li
                  key={f.title}
                  className={`lp-pop absolute flex items-center gap-3 whitespace-nowrap rounded-full bg-white/80 py-2 pl-2 pr-5 shadow-[0_14px_36px_rgba(11,31,58,0.12)] backdrop-blur-md ${f.pos}`}
                  style={delay(1.2 + i * 0.18)}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: `${f.color}1f`, color: f.color }}>
                    <Icon name={f.icon} className="h-5 w-5" />
                  </span>
                  <span className="text-base font-semibold leading-tight text-ink">{f.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
