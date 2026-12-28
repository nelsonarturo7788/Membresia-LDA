'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const DURATIONS = [
  { value: '1', label: '1 mes' },
  { value: '3', label: '3 meses' },
  { value: '6', label: '6 meses' },
  { value: '12', label: '1 año' },
  { value: 'fecha', label: 'Hasta una fecha' },
];

const REASONS = ['Cortesía', 'Paciente de terapia', 'Pagó por fuera de ePayco', 'Equipo'];

const input =
  'w-full rounded-xl border border-outline-variant/60 bg-white px-3.5 py-2.5 text-[15px] text-on-surface outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20';

/** Botón "Agregar miembro" con su formulario: da acceso a alguien que no paga por ePayco. */
export function AddMemberButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<null | { email: string; until: string; isNewUser: boolean; emailSent: boolean; emailError: string | null }>(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('1');
  const [until, setUntil] = useState('');
  const [reason, setReason] = useState('');
  // Mínimo del selector de fecha: mañana (se calcula una vez al montar)
  const [tomorrow] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));

  const reset = () => {
    setEmail(''); setName(''); setDuration('1'); setUntil(''); setReason(''); setError(''); setDone(null);
  };
  const close = () => { setOpen(false); reset(); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (duration === 'fecha' && !until) return setError('Elige la fecha hasta la que tendrá acceso.');
    setSaving(true);
    try {
      const res = await fetch('/api/admin/add-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          name,
          reason,
          months: duration === 'fecha' ? undefined : Number(duration),
          until: duration === 'fecha' ? until : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error || 'No se pudo agregar. Intenta de nuevo.');
      setDone({ email, until: data.until, isNewUser: data.isNewUser, emailSent: data.emailSent, emailError: data.emailError });
      router.refresh();
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2.5 font-label-md font-bold text-white shadow-sm transition hover:bg-secondary/90"
      >
        <span className="material-symbols-outlined text-[20px]">person_add</span>
        Agregar miembro
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-member-title"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-surface-container-lowest p-6 shadow-xl sm:max-w-lg sm:rounded-3xl"
          >
            {done ? (
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary/10 text-secondary">
                  <span className="material-symbols-outlined text-[30px]">check_circle</span>
                </div>
                <h2 id="add-member-title" className="font-title-lg text-on-surface font-bold">
                  {done.isNewUser ? 'Miembro agregado' : 'Acceso activado'}
                </h2>
                <p className="mt-2 text-body-md text-on-surface-variant">
                  <strong>{done.email}</strong> tiene acceso hasta el <strong>{done.until}</strong>.
                </p>
                {done.emailSent ? (
                  <p className="mt-3 rounded-xl bg-secondary/10 px-4 py-3 text-body-sm text-secondary">
                    {done.isNewUser
                      ? 'Le enviamos un correo con su usuario y contraseña. Si no lo ve, que revise Spam.'
                      : 'Ya tenía cuenta: le avisamos por correo que su acceso está activo. Entra con su contraseña de siempre.'}
                  </p>
                ) : (
                  <p className="mt-3 rounded-xl bg-amber-100 px-4 py-3 text-body-sm text-amber-800">
                    El acceso quedó activo, pero el correo no salió ({done.emailError}). Puede entrar con &quot;¿Olvidaste tu contraseña?&quot; en la página de ingreso.
                  </p>
                )}
                <div className="mt-6 flex justify-center gap-3">
                  <button type="button" onClick={reset} className="rounded-full border border-outline-variant px-5 py-2.5 font-label-md font-bold text-on-surface hover:bg-surface-container">
                    Agregar otro
                  </button>
                  <button type="button" onClick={close} className="rounded-full bg-secondary px-5 py-2.5 font-label-md font-bold text-white hover:bg-secondary/90">
                    Listo
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <h2 id="add-member-title" className="font-title-lg text-on-surface font-bold">Agregar miembro sin ePayco</h2>
                  <p className="mt-1 text-body-sm text-on-surface-variant">
                    Tendrá acceso a la membresía sin pagar por ePayco. Si no tiene cuenta, se crea y le llega un correo con su usuario y contraseña.
                  </p>
                </div>

                <label className="block">
                  <span className="mb-1 block font-label-sm font-bold text-on-surface">Correo</span>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="correo@ejemplo.com" autoComplete="off" />
                </label>

                <label className="block">
                  <span className="mb-1 block font-label-sm font-bold text-on-surface">Nombre</span>
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="Nombre y apellido" autoComplete="off" />
                </label>

                <div>
                  <span className="mb-1 block font-label-sm font-bold text-on-surface">Cuánto tiempo</span>
                  <div className="flex flex-wrap gap-2">
                    {DURATIONS.map((d) => (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setDuration(d.value)}
                        className={`rounded-full border px-4 py-2 font-label-sm font-bold transition ${
                          duration === d.value ? 'border-secondary bg-secondary text-white' : 'border-outline-variant/60 text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                  {duration === 'fecha' && (
                    <input type="date" min={tomorrow} value={until} onChange={(e) => setUntil(e.target.value)} className={`${input} mt-2`} />
                  )}
                  <p className="mt-1.5 text-label-xs text-on-surface-variant">Si ya tiene acceso, el tiempo se suma; nunca se le acorta.</p>
                </div>

                <div>
                  <label className="block">
                    <span className="mb-1 block font-label-sm font-bold text-on-surface">
                      Motivo <span className="font-normal text-on-surface-variant">(opcional)</span>
                    </span>
                    <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} className={input} placeholder="Cortesía, paciente de terapia…" maxLength={200} />
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {REASONS.map((r) => (
                      <button key={r} type="button" onClick={() => setReason(r)} className="rounded-full bg-surface-container px-3 py-1 text-label-xs font-semibold text-on-surface-variant hover:bg-surface-container-high">
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {error && <p className="rounded-xl bg-error/10 px-4 py-3 text-body-sm text-error">{error}</p>}

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={close} className="rounded-full border border-outline-variant px-5 py-2.5 font-label-md font-bold text-on-surface hover:bg-surface-container">
                    Cancelar
                  </button>
                  <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2.5 font-label-md font-bold text-white hover:bg-secondary/90 disabled:opacity-60">
                    {saving ? 'Agregando…' : 'Agregar y enviar correo'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
