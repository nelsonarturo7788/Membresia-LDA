/**
 * Fondo vivo de la propuesta: manchas grandes de color (tonos del logo) que se
 * mueven despacio detrás de todo el contenido. Usa degradados radiales en vez de
 * filtros de desenfoque para que vaya fluido también en el celular.
 */
const CSS = `
.lp-aurora { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
.lp-aurora span {
  position: absolute; width: 70vmax; height: 70vmax; border-radius: 50%;
  will-change: transform;
}
.lp-aurora .a1 { background: radial-gradient(circle, rgba(18,160,74,.30) 0%, rgba(18,160,74,0) 62%); top: -25vmax; left: -20vmax; animation: lp-drift-1 26s ease-in-out infinite alternate; }
.lp-aurora .a2 { background: radial-gradient(circle, rgba(43,147,209,.32) 0%, rgba(43,147,209,0) 62%); top: -10vmax; right: -30vmax; animation: lp-drift-2 32s ease-in-out infinite alternate; }
.lp-aurora .a3 { background: radial-gradient(circle, rgba(214,0,111,.20) 0%, rgba(214,0,111,0) 60%); bottom: -35vmax; left: 10vmax; animation: lp-drift-3 36s ease-in-out infinite alternate; }
.lp-aurora .a4 { background: radial-gradient(circle, rgba(238,171,82,.26) 0%, rgba(238,171,82,0) 60%); bottom: -25vmax; right: -15vmax; animation: lp-drift-4 30s ease-in-out infinite alternate; }
.lp-aurora .a5 { background: radial-gradient(circle, rgba(140,110,220,.14) 0%, rgba(140,110,220,0) 60%); top: 25%; left: 25%; width: 55vmax; height: 55vmax; animation: lp-drift-5 40s ease-in-out infinite alternate; }
@keyframes lp-drift-1 { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(18vw,14vh) scale(1.15); } 100% { transform: translate(6vw,32vh) scale(.95); } }
@keyframes lp-drift-2 { 0% { transform: translate(0,0) scale(1.05); } 50% { transform: translate(-22vw,18vh) scale(.9); } 100% { transform: translate(-8vw,38vh) scale(1.1); } }
@keyframes lp-drift-3 { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(20vw,-20vh) scale(1.2); } 100% { transform: translate(-10vw,-8vh) scale(1); } }
@keyframes lp-drift-4 { 0% { transform: translate(0,0) scale(1); } 50% { transform: translate(-18vw,-16vh) scale(1.1); } 100% { transform: translate(-30vw,-4vh) scale(.92); } }
@keyframes lp-drift-5 { 0% { transform: translate(0,0) scale(.9); } 50% { transform: translate(-16vw,10vh) scale(1.15); } 100% { transform: translate(14vw,-12vh) scale(1); } }
@media (prefers-reduced-motion: reduce) { .lp-aurora span { animation: none; } }
`;

export function AuroraFondo() {
  return (
    <div aria-hidden="true" className="lp-aurora">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span className="a1" />
      <span className="a2" />
      <span className="a3" />
      <span className="a4" />
      <span className="a5" />
    </div>
  );
}
