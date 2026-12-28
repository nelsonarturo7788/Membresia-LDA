-- Miembros sin ePayco: acceso a la membresía dado a mano desde el panel (Suscriptores → Agregar miembro).
-- Solo agrega columnas; no cambia ninguna membresía existente (todas quedan como 'epayco').
alter table public.memberships add column if not exists source text not null default 'epayco';
alter table public.memberships add column if not exists manual_reason text;
alter table public.memberships add column if not exists added_by text;
notify pgrst, 'reload schema';
