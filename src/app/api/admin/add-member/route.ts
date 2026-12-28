import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { addMonths } from 'date-fns';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { verifyAdmin } from '@/lib/authAdmin';
import { logAdminAction } from '@/lib/adminLog';
import { sendWelcomeSubscriberEmail } from '@/lib/email';

/**
 * Miembros sin ePayco: un administrador da acceso a la membresía a alguien que no paga por
 * ePayco (cortesía, paciente de terapia, pago por fuera, etc.). No toca el aviso de pagos.
 * - Correo sin cuenta → se crea la cuenta y se le envían sus credenciales.
 * - Correo con cuenta → se activa o extiende su acceso (nunca se acorta) y se le avisa.
 */

const MONTH_OPTIONS = [1, 3, 6, 12];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Misma forma de contraseña temporal que usa el alta por ePayco: LDA- + 8 caracteres. */
function temporaryPassword(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 8; i++) out += alphabet[crypto.randomInt(alphabet.length)];
  return `LDA-${out}`;
}

async function findAuthUserByEmail(email: string) {
  const perPage = 1000;
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
    if (error || !data) return null;
    const found = data.users.find((u) => u.email?.toLowerCase() === email);
    if (found) return found;
    if (data.users.length < perPage) return null;
  }
  return null;
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdmin(req);
  if (!auth) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const email = String(body.email || '').toLowerCase().trim();
  const name = String(body.name || '').trim().slice(0, 120);
  const reason = String(body.reason || '').trim().slice(0, 200);
  const months = Number(body.months);
  const until = typeof body.until === 'string' ? body.until : '';

  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Escribe un correo válido.' }, { status: 400 });
  if (!name) return NextResponse.json({ error: 'Escribe el nombre.' }, { status: 400 });

  // Hasta cuándo: N meses desde hoy (o desde que termine su acceso actual), o una fecha elegida
  const now = new Date();
  let customEnd: Date | null = null;
  if (until) {
    customEnd = new Date(`${until}T23:59:59-05:00`); // fin de ese día, hora de Colombia
    if (isNaN(customEnd.getTime()) || customEnd <= now) {
      return NextResponse.json({ error: 'La fecha debe ser posterior a hoy.' }, { status: 400 });
    }
    if (customEnd > addMonths(now, 60)) {
      return NextResponse.json({ error: 'La fecha no puede pasar de 5 años.' }, { status: 400 });
    }
  } else if (!MONTH_OPTIONS.includes(months)) {
    return NextResponse.json({ error: 'Elige cuánto tiempo tendrá acceso.' }, { status: 400 });
  }

  // 1. Cuenta: la existente o una nueva
  let userId: string | null = null;
  let password = '';
  const { data: profile } = await supabaseAdmin.from('profiles').select('id, full_name').eq('email', email).maybeSingle();
  if (profile) userId = profile.id;
  else {
    const existing = await findAuthUserByEmail(email);
    if (existing) userId = existing.id;
  }
  const isNewUser = !userId;

  if (!userId) {
    password = temporaryPassword();
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: name },
    });
    if (error || !created?.user) {
      return NextResponse.json({ error: `No se pudo crear la cuenta: ${error?.message || 'error desconocido'}` }, { status: 500 });
    }
    userId = created.user.id;
  }

  const profileRow: Record<string, string> = { id: userId, email, updated_at: now.toISOString() };
  if (isNewUser || !profile?.full_name) profileRow.full_name = name;
  const { error: profileError } = await supabaseAdmin.from('profiles').upsert(profileRow);
  if (profileError) return NextResponse.json({ error: `No se pudo guardar el perfil: ${profileError.message}` }, { status: 500 });

  // 2. Membresía: activa hasta la nueva fecha, sin acortar nunca un acceso que ya tenga
  const { data: previous } = await supabaseAdmin
    .from('memberships')
    .select('status, current_period_end')
    .eq('user_id', userId)
    .maybeSingle();
  const previousEnd = previous?.current_period_end ? new Date(previous.current_period_end) : null;
  const hadAccess = previous?.status === 'active' && !!previousEnd && previousEnd > now;

  let periodEnd = customEnd ?? addMonths(hadAccess ? previousEnd! : now, months);
  if (previousEnd && previousEnd > periodEnd) periodEnd = previousEnd;

  const { error: memError } = await supabaseAdmin.from('memberships').upsert(
    {
      user_id: userId,
      status: 'active',
      current_period_start: hadAccess ? undefined : now.toISOString(),
      current_period_end: periodEnd.toISOString(),
      source: 'manual',
      manual_reason: reason || null,
      added_by: auth.user?.email || null,
      updated_at: now.toISOString(),
    },
    { onConflict: 'user_id' }
  );
  if (memError) {
    const missingSql = /source|manual_reason|added_by/.test(memError.message);
    return NextResponse.json(
      {
        error: missingSql
          ? 'Falta ejecutar el SQL de "miembros sin ePayco" en Supabase.'
          : `No se pudo activar la membresía: ${memError.message}`,
      },
      { status: 500 }
    );
  }

  // 3. Correo con sus credenciales (o aviso de que ya tiene acceso, si la cuenta existía)
  const untilLabel = new Intl.DateTimeFormat('es-CO', {
    timeZone: 'America/Bogota',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(periodEnd);
  let emailSent = false;
  let emailError: string | null = null;
  try {
    const result = await sendWelcomeSubscriberEmail({
      to: email,
      name,
      password: isNewUser ? password : undefined,
      isNewUser,
      manualUntil: untilLabel,
    });
    emailSent = !!result?.success;
    if (!result?.success) emailError = result?.error || 'error desconocido';
  } catch (err) {
    emailError = err instanceof Error ? err.message : 'error desconocido';
  }

  await logAdminAction(
    auth,
    isNewUser ? 'creó' : 'activó',
    'suscriptores',
    { id: userId, label: `Miembro sin ePayco: ${email}` },
    { hasta: periodEnd.toISOString(), motivo: reason || null, correo_enviado: emailSent }
  );

  return NextResponse.json({ success: true, isNewUser, until: untilLabel, emailSent, emailError });
}
