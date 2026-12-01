/*
 * Nav inteligente: si la persona tiene una sesión iniciada, cambia el link
 * "Acceso clientes" por "Panel" (admin) o "Panel de cliente".
 *
 * Para no descargar la librería de Supabase (pesada) en cada visita, primero
 * se mira si hay una sesión guardada en el navegador. Solo si existe se carga Supabase.
 * Para usarlo: <script type="module" src="assets/nav-sesion.js"></script>
 */
const CLAVE_SESION = 'sb-tbfznbtcaqnegklmofaa-auth-token';

function haySesionGuardada() {
  try { return !!localStorage.getItem(CLAVE_SESION); } catch (e) { return false; }
}

(async () => {
  const link = document.getElementById('nav-login');
  if (!link || !haySesionGuardada()) return;
  try {
    const { perfilActual } = await import('./supabase.js');
    const p = await perfilActual();
    if (!p) return;
    if (p.rol === 'admin') { link.textContent = 'Panel'; link.href = 'panel.html'; }
    else { link.textContent = 'Panel de cliente'; link.href = 'portal.html'; }
  } catch (e) { /* sin sesión o sin conexión: queda "Acceso clientes" */ }
})();
