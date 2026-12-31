import Link from 'next/link';
import { Reveal } from '../ui/Reveal';
import { Icon } from '../ui/Icon';
import { CarruselAuto } from './CarruselAuto';
import { CLINIC_STATS } from '@/lib/clinic';
import { FEATURED_TESTIMONIALS, TESTIMONIALS, type Testimonial } from '@/lib/testimonials';

const AVATAR_COLORS = ['#12a04a', '#2b93d1', '#d6006f', '#ec6f31', '#133a73', '#8dc42a'];

function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

function Card({ t, i }: { t: Testimonial; i: number }) {
  return (
    <figure className="flex h-full flex-col rounded-[1.75rem] border border-white/70 bg-white/70 p-6 shadow-[0_18px_50px_rgba(11,31,58,0.08)] backdrop-blur sm:p-7">
      <Icon name="quote" className="h-9 w-9 text-sun" />
      <blockquote className="mt-4 flex-1 font-display text-[1.35rem] leading-snug text-ink">
        “{t.highlight ?? t.text.slice(0, 160) + '…'}”
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-5">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-semibold text-white"
          style={{ backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
        >
          {initials(t.name)}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold leading-tight text-ink">{t.name}</span>
          <span className="block text-sm leading-snug text-body">
            {t.context}
            {t.place ? ` · ${t.place}` : ''}
          </span>
        </span>
      </figcaption>
      <Link
        href={`/testimonios#${t.id}`}
        className="group mt-4 inline-flex w-fit items-center gap-1.5 text-base font-semibold text-brand"
      >
        Leer su historia
        <Icon name="arrow-right" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </figure>
  );
}

/**
 * Testimonios de la portada: cifras del centro + tarjetas.
 * Celular: tarjetas que se deslizan de lado. Computador: cuadrícula de 3 columnas.
 */
export function TestimoniosPropuesta() {
  const rating = CLINIC_STATS.find((s) => s.value.includes('/5'));
  const others = CLINIC_STATS.filter((s) => s !== rating);

  return (
    <section id="testimonios" className="scroll-mt-24 py-16 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-10">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-calm">Historias reales</p>
          <h2 className="mt-3 font-display text-[2.4rem] leading-[1.05] text-ink sm:text-5xl lg:text-[3.2rem]">
            Lo que dicen nuestros pacientes
          </h2>
          {rating && (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg text-body">
              <span className="text-xl text-sun" aria-hidden="true">★</span>
              <span>
                <b className="font-semibold text-ink">{rating.value}</b> {rating.label}
              </span>
            </p>
          )}
        </Reveal>

        {/* Cifras del centro */}
        <Reveal delay={80}>
          <dl className="mt-8 grid grid-cols-3 gap-3 sm:gap-5">
            {others.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/50 px-3 py-4 text-center backdrop-blur sm:px-5">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block whitespace-nowrap font-display text-[1.7rem] leading-none text-ink sm:text-4xl">{s.value}</span>
                  <span className="mt-2 block text-xs leading-snug text-body sm:text-sm">{s.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      {/* Tarjetas: deslizables en celular, cuadrícula en computador */}
      <Reveal delay={140}>
        <CarruselAuto
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 [scrollbar-width:none] sm:scroll-px-6 sm:px-6 lg:mx-auto lg:grid lg:max-w-[1240px] lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-10 [&::-webkit-scrollbar]:hidden"
          label="Testimonios de pacientes"
        >
          {FEATURED_TESTIMONIALS.map((t, i) => (
            <li key={t.id} className="w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
              <Card t={t} i={i} />
            </li>
          ))}
        </CarruselAuto>
        <p className="mt-1 px-5 text-sm text-body lg:hidden" aria-hidden="true">
          Pasan solos, o deslízalos tú →
        </p>
      </Reveal>

      <div className="mx-auto max-w-[1240px] px-5 sm:px-6 lg:px-10">
        <Reveal delay={100} className="mt-8">
          <Link
            href="/testimonios"
            className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink px-7 text-lg font-semibold text-white transition-colors hover:bg-brand sm:w-auto"
          >
            Ver los {TESTIMONIALS.length} testimonios
            <Icon name="arrow-right" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
