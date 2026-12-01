-- ═══════════════════════════════════════════════════════════════════
--  VERIFICAR LA SEGURIDAD DE LA BASE (solo lectura)
--  Pegá cada bloque en Supabase → SQL Editor → Run. Ninguno modifica nada.
--  Al lado de cada consulta está escrito qué resultado es el correcto.
-- ═══════════════════════════════════════════════════════════════════

-- 1) ¿Todas las tablas tienen RLS activado?
--    CORRECTO: las 4 filas dicen "true" en rls_activo (profiles, documentos, pagos, heartbeat).
select c.relname as tabla, c.relrowsecurity as rls_activo
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;

-- 2) ¿Qué reglas (políticas) existen?
--    CORRECTO:
--      · Cada tabla con datos tiene una regla de admin ("ALL") y una de cliente que es solo "SELECT".
--      · NO debe aparecer ninguna regla con INSERT / UPDATE / DELETE para clientes ni para "anon".
--      · "heartbeat" no debe tener ninguna regla (se escribe solo con la función).
select tablename, policyname, cmd as operacion, roles, qual as condicion, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3) ¿Quién puede ejecutar qué función?
--    CORRECTO: heartbeat() puede ejecutarla anon (es a propósito: solo actualiza una fecha).
--    es_admin() no necesita ser llamada desde afuera.
select routine_name as funcion, grantee as rol, privilege_type
from information_schema.routine_privileges
where routine_schema = 'public' and grantee in ('anon','authenticated','PUBLIC')
order by 1, 2;

-- 4) ¿es_admin() está protegida contra desvíos de esquema?
--    CORRECTO: la columna "config" muestra  {search_path=public}
select proname as funcion, prosecdef as security_definer, proconfig as config
from pg_proc
where pronamespace = 'public'::regnamespace and proname in ('es_admin','heartbeat');

-- 5) ¿Cuántos admins hay?
--    CORRECTO: solo vos (1 fila, o las que vos sepas). Si aparece alguien que no reconocés, avisá.
select id, email, rol from public.profiles where rol = 'admin';

-- ───────────────────────────────────────────────────────────────────
--  PRUEBA DESDE AFUERA (como visitante anónimo, sin iniciar sesión)
--  Abrí una ventana de incógnito, F12 → Consola, y pegá esto en la página
--  de tu sitio (por ejemplo https://martinromerostudio.com.ar/panel.html):
--
--    const { db } = await import('./assets/supabase.js');
--    for (const t of ['profiles','documentos','pagos','heartbeat']) {
--      const r = await db.from(t).select('*').limit(3);
--      console.log(t, 'filas visibles:', r.data?.length, r.error?.message || '');
--    }
--
--  CORRECTO: las 4 dicen "filas visibles: 0".
--  Si alguna muestra filas, hay una regla abierta: avisame y la cerramos.
-- ───────────────────────────────────────────────────────────────────
