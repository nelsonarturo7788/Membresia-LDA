import Link from 'next/link';
import { Reveal } from '../ui/Reveal';
import { Icon } from '../ui/Icon';

/**
 * "Yo superé la ansiedad después de estar mal medicado." (texto del boceto de Nicolás).
 * En el celular va justo debajo de la foto de la portada, sin repetir foto.
 * En el computador lleva la foto de Nelson al lado.
 */
export function HistoriaNelson() {
  return (
    <section id="quien-soy" className="scroll-mt-24 px-5 pb-16 pt-4 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <Reveal className="hidden lg:col-span-5 lg:block">
          <div className="overflow-hidden rounded-[2rem] shadow-[0_30px_70px_rgba(11,31,58,0.14)]">
            <img
              src="/nelson-quien-soy.jpg"
              alt="Psic. Nelson Arturo"
              className="aspect-[4/5] w-full object-cover object-[70%_center]"
            />
          </div>
        </Reveal>

        <Reveal className="lg:col-span-7 lg:pl-6">
          <h2 className="font-display text-[1.9rem] leading-[1.12] text-ink sm:text-[2.5rem] lg:text-[2.8rem]">
            <span className="block text-calm">Yo superé la ansiedad</span>
            después de estar mal medicado.
          </h2>

          <div className="mt-6 space-y-5 text-lg leading-relaxed text-body sm:text-xl">
            <p>
              Mi historia comienza en los años 90, cuando ya sufría de ansiedad, pero{' '}
              <strong className="font-semibold text-ink">no lo sabía</strong>. Mi primer acercamiento a un psicólogo fue
              terrible: terminé sintiéndome peor y tomando medicación psiquiátrica.
            </p>
            <p>
              Hoy, con <strong className="font-semibold text-ink">más de 20 años de experiencia</strong>, he acompañado a
              miles de pacientes de todo el mundo en su proceso para superar la ansiedad y los ataques de pánico mediante
              herramientas psicológicas, sin medicamentos.
            </p>
          </div>

          <div className="mt-7 flex items-center gap-4">
            <span aria-hidden="true" className="h-12 w-1 rounded-full bg-[linear-gradient(180deg,#12a04a,#2b93d1,#d6006f)]" />
            <div>
              <p className="font-display text-xl font-semibold text-ink">Nelson Arturo</p>
              <p className="text-base text-body">Psicólogo fundador de Libre de Ansiedad</p>
            </div>
          </div>

          <Link
            href="/equipo#nelson-arturo"
            className="group mt-8 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-calm px-8 text-lg font-semibold text-white shadow-[0_12px_30px_rgba(18,160,74,0.25)] transition-colors hover:bg-[#0e8a3f]"
          >
            Mi historia
            <Icon name="arrow-right" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
