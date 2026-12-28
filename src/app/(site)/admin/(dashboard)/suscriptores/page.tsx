import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import Link from 'next/link';
import { SuspendButton } from './SuspendButton';
import { AddMemberButton } from './AddMemberButton';
import { Pagination, pageSlice, readPage } from '@/components/admin/Pagination';
import { countMembershipStates, getMembershipState, MEMBERSHIP_STATE_LABEL, type MembershipState } from '@/lib/membership';

const STATE_BADGE: Record<MembershipState, { box: string; dot: string }> = {
  al_dia: { box: 'bg-secondary/10 text-secondary border-secondary/20', dot: 'bg-secondary animate-pulse' },
  vencida: { box: 'bg-amber-100 text-amber-800 border-amber-300', dot: 'bg-amber-500' },
  pago_fallido: { box: 'bg-error/10 text-error border-error/20', dot: 'bg-error' },
  suspendida: { box: 'bg-surface-container-high text-on-surface-variant border-outline-variant/50', dot: 'bg-on-surface-variant' },
  incompleta: { box: 'bg-surface-container-high text-on-surface-variant border-outline-variant/50', dot: 'bg-on-surface-variant' },
};

export const revalidate = 0;

type Group = 'epayco' | 'manual';

/** Miembro sin ePayco: agregado a mano desde el panel y sin un pago de ePayco vinculado. */
function groupOf(m: { source?: string | null; epayco_subscription_id?: string | null }): Group {
  return m.source === 'manual' && !m.epayco_subscription_id ? 'manual' : 'epayco';
}

const BOGOTA_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' });
const BOGOTA_SHORT = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** "Hoy", "Ayer", "Hace N días"... contando días calendario en hora de Colombia. */
function relativeDay(iso: string): string {
  const days = Math.round((Date.parse(BOGOTA_DAY.format(new Date())) - Date.parse(BOGOTA_DAY.format(new Date(iso)))) / 86400000);
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  if (days < 30) return `Hace ${days} días`;
  const months = Math.floor(days / 30);
  return months < 12 ? `Hace ${months} ${months === 1 ? 'mes' : 'meses'}` : 'Hace más de un año';
}

/** Último inicio de sesión de cada usuario (Supabase Auth), por id. Si falla, la columna queda vacía. */
async function lastSignIns(): Promise<{ map: Map<string, string | null>; error: string | null }> {
  const map = new Map<string, string | null>();
  const perPage = 1000;
  try {
    for (let page = 1; page <= 20; page++) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
      if (error || !data) return { map, error: error?.message || 'sin respuesta' };
      for (const u of data.users) map.set(u.id, u.last_sign_in_at ?? null);
      if (data.users.length < perPage) break;
    }
  } catch (err) {
    return { map, error: err instanceof Error ? err.message : 'error desconocido' };
  }
  return { map, error: null };
}

export default async function AdminSuscriptoresPage({ searchParams }: { searchParams: Promise<{ pagina?: string; grupo?: string }> }) {
  const { pagina, grupo } = await searchParams;
  const group: Group = grupo === 'manual' ? 'manual' : 'epayco';
  // Fetch memberships joined with profiles
  const [{ data: memberships, error }, signInData] = await Promise.all([
    supabaseAdmin.from('memberships').select('*, profiles(email, full_name)').order('created_at', { ascending: false }),
    lastSignIns(),
  ]);
  const signIns = signInData.map;

  // Estadísticas
  // Al día = pagada y vigente; Pendientes de pago = vencida o cobro fallido; Suspendidas = por un admin
  type Row = NonNullable<typeof memberships>[number];
  const byGroup: Record<Group, Row[]> = { epayco: [], manual: [] };
  for (const m of memberships || []) byGroup[groupOf(m)].push(m);
  const rows = byGroup[group];
  const counts = countMembershipStates(rows);
  const view = pageSlice(rows, readPage(pagina), 20);
  const isManual = group === 'manual';

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-variant/30 pb-6">
        <div>
          <h1 className="font-headline-md text-headline-md text-primary font-bold tracking-tight">Suscriptores</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Gestiona los miembros de la plataforma y el estado de sus membresías.
          </p>
          <div className="mt-4">
            <AddMemberButton />
          </div>
        </div>
        {/* Stats bar */}
        <div className="flex flex-wrap items-center gap-5 sm:gap-6">
          {[
            { label: 'Total', value: counts.total, color: 'text-primary' },
            { label: 'Al día', value: counts.al_dia, color: 'text-secondary' },
            { label: 'Pendientes de pago', value: counts.pendientes, color: 'text-amber-700' },
            { label: 'Suspendidas', value: counts.suspendidas, color: 'text-error' },
          ].map((stat, index) => (
            <div key={stat.label} className="flex items-center gap-5 sm:gap-6">
              {index > 0 && <div className="h-10 w-px bg-outline-variant/50"></div>}
              <div className="flex flex-col items-end">
                <span className="font-label-xs text-on-surface-variant uppercase tracking-wider">{stat.label}</span>
                <span className={`font-headline-sm font-bold ${stat.color}`}>{stat.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grupos: los que pagan por ePayco y los agregados a mano */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Grupo de suscriptores">
        {([
          { key: 'epayco', label: 'Vinculados a ePayco', icon: 'credit_card', href: '/admin/suscriptores' },
          { key: 'manual', label: 'Sin ePayco', icon: 'volunteer_activism', href: '/admin/suscriptores?grupo=manual' },
        ] as const).map((t) => {
          const active = group === t.key;
          return (
            <Link
              key={t.key}
              href={t.href}
              role="tab"
              aria-selected={active}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-label-md font-bold transition ${
                active ? 'border-primary bg-primary text-white' : 'border-outline-variant/50 bg-surface-container-lowest/80 text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{t.icon}</span>
              {t.label}
              <span className={`rounded-full px-2 py-0.5 text-[12px] ${active ? 'bg-white/20' : 'bg-surface-container-high'}`}>{byGroup[t.key].length}</span>
            </Link>
          );
        })}
      </div>

      {error ? (
        <div className="p-4 bg-error-container text-on-error-container rounded-xl">
          Error cargando suscriptores: {error.message}
        </div>
      ) : rows.length > 0 ? (
        <div className="bg-surface-container-lowest/90 backdrop-blur-xl rounded-3xl shadow-sm border border-outline-variant/30 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container/50 border-b border-outline-variant/30">
                  <th className="p-4 font-label-sm text-on-surface-variant font-bold uppercase tracking-wider">Paciente</th>
                  <th className="p-4 font-label-sm text-on-surface-variant font-bold uppercase tracking-wider">Estado</th>
                  <th className="p-4 font-label-sm text-on-surface-variant font-bold uppercase tracking-wider whitespace-nowrap">Vence</th>
                  <th className="p-4 font-label-sm text-on-surface-variant font-bold uppercase tracking-wider hidden lg:table-cell">Último ingreso</th>
                  <th className="p-4 font-label-sm text-on-surface-variant font-bold uppercase tracking-wider hidden md:table-cell whitespace-nowrap">{isManual ? 'Motivo' : 'Ref. ePayco'}</th>
                  <th className="p-4 font-label-sm text-on-surface-variant font-bold uppercase tracking-wider">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {view.items.map((sub) => {
                  const profile = sub.profiles as any;
                  const email = profile?.email || 'Sin correo';
                  const name = profile?.full_name || email.split('@')[0];
                  const initial = name.charAt(0).toUpperCase();
                  
                  const state = getMembershipState(sub);
                  // Verificar si ya venció
                  const isExpired = sub.current_period_end 
                    ? new Date(sub.current_period_end) < new Date() 
                    : false;
                  
                  return (
                    <tr key={sub.id} className="hover:bg-surface-container/30 transition-colors">
                      {/* Paciente */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm shrink-0">
                            {initial}
                          </div>
                          <div>
                            <p className="font-label-md text-on-surface font-bold">{name}</p>
                            <p className="font-label-xs text-on-surface-variant">{email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Estado */}
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 rounded-full font-label-xs font-bold border ${STATE_BADGE[state].box}`}>
                          <span className={`w-2 h-2 rounded-full ${STATE_BADGE[state].dot}`}></span>
                          {MEMBERSHIP_STATE_LABEL[state]}
                        </span>
                      </td>

                      {/* Vencimiento */}
                      <td className="p-4 font-body-sm text-on-surface-variant">
                        {sub.current_period_end ? (
                          <span className={`whitespace-nowrap ${isExpired ? 'text-error font-semibold' : ''}`}>
                            {format(new Date(sub.current_period_end), 'd MMM yyyy', { locale: es })}
                          </span>
                        ) : (
                          'N/A'
                        )}
                      </td>

                      {/* Último ingreso */}
                      <td className="p-4 hidden lg:table-cell">
                        {(() => {
                          if (!signIns.has(sub.user_id)) return <span className="font-body-sm text-on-surface-variant">—</span>;
                          const last = signIns.get(sub.user_id);
                          if (!last) {
                            return (
                              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-1 font-label-xs font-bold text-amber-800">
                                <span className="material-symbols-outlined text-[14px]">schedule</span>
                                Nunca ha entrado
                              </span>
                            );
                          }
                          return (
                            <div>
                              <p className="font-body-sm font-semibold text-on-surface whitespace-nowrap">{relativeDay(last)}</p>
                              <p className="font-label-xs text-on-surface-variant whitespace-nowrap">{BOGOTA_SHORT.format(new Date(last))}</p>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Ref. ePayco o motivo */}
                      <td className="p-4 hidden md:table-cell">
                        {isManual ? (
                          <div className="max-w-[220px]">
                            <p className="font-body-sm text-on-surface">{sub.manual_reason || 'Sin motivo'}</p>
                            {sub.added_by && <p className="font-label-xs text-on-surface-variant">Por {sub.added_by}</p>}
                          </div>
                        ) : (
                        <span className="font-mono text-xs text-on-surface-variant bg-surface-container px-2 py-1 rounded">
                          {sub.epayco_subscription_id ? 
                            `...${sub.epayco_subscription_id.slice(-8)}` : 
                            'N/A'
                          }
                        </span>
                        )}
                      </td>

                      {/* Acción */}
                      <td className="p-4">
                        <SuspendButton membershipId={sub.id} currentStatus={sub.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-outline-variant/30 px-4 py-2">
            <Pagination basePath="/admin/suscriptores" params={{ grupo: isManual ? 'manual' : undefined }} page={view.page} totalPages={view.totalPages} total={view.total} pageSize={20} label="suscriptores" />
          </div>
          {signInData.error && (
            <p className="px-4 py-2 border-t border-outline-variant/30 font-label-xs text-amber-800 bg-amber-50">
              No se pudo leer el último ingreso: {signInData.error}
            </p>
          )}
          {/* Footer de la tabla */}
          <div className="px-4 py-3 bg-surface-container/30 border-t border-outline-variant/30 text-right">
            <p className="font-label-xs text-on-surface-variant">
              {isManual
                ? 'Miembros con acceso dado desde el panel, sin cobros en ePayco. Su acceso termina en la fecha de vencimiento; para darles más tiempo, agrégalos de nuevo con el mismo correo.'
                : 'Los estados se actualizan automáticamente con los avisos de ePayco (ver Pagos ePayco). Para detener cobros, gestiona la suscripción en el panel de ePayco.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col justify-center items-center text-center py-20 bg-surface-container-lowest/50 rounded-3xl border border-dashed border-outline-variant/50">
          <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4 text-secondary">
            <span className="material-symbols-outlined text-[32px]">groups</span>
          </div>
          <h3 className="font-title-lg text-on-surface font-bold">{isManual ? 'Aún no hay miembros sin ePayco' : 'Aún no hay suscriptores'}</h3>
          <p className="text-body-md text-on-surface-variant mt-2 max-w-md">
            {isManual
              ? 'Usa “Agregar miembro” para dar acceso a alguien que no paga por ePayco: cortesías, pacientes de terapia, pagos por fuera…'
              : 'Cuando tus pacientes compren la membresía, aparecerán aquí automáticamente.'}
          </p>
        </div>
      )}
    </div>
  );
}
