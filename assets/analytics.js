/*
 * Analítica de Martin Romero Studio — Google Analytics 4 con aviso de cookies.
 *
 * Cómo funciona:
 * 1. La primera vez que alguien entra, aparece un aviso chico abajo con "Aceptar" y "Rechazar".
 * 2. Google Analytics SOLO se carga si la persona acepta. Si rechaza, no se carga nada.
 *    Se usa Consent Mode v2: por defecto todo está denegado y se habilita solo al aceptar.
 * 3. La elección se guarda en el navegador (localStorage), así el aviso no vuelve a aparecer.
 * 4. Cualquier link con data-cookies (ej. "Cookies" en el footer) vuelve a abrir el aviso.
 * 5. Se miden solos los clics en WhatsApp, Instagram, LinkedIn, email y botones de planes.
 *
 * Para usarlo en una página nueva, agregá antes de </body>:
 *   <script src="assets/analytics.js" defer></script>
 */
(function () {
  'use strict';

  var GA_ID = 'G-E12DS6RZ6X';
  var STORAGE_KEY = 'mrs-cookies'; // valores: 'si' | 'no'
  var gaCargado = false;

  // --- Guardar / leer la elección (con try/catch por si el navegador bloquea el almacenamiento)
  function leerEleccion() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function guardarEleccion(valor) {
    try { localStorage.setItem(STORAGE_KEY, valor); } catch (e) { /* sin almacenamiento */ }
  }

  // --- Consent Mode v2: antes de cualquier otra cosa, todo queda DENEGADO por defecto.
  //     (Esto no carga nada ni guarda cookies: solo le dice a Google "todavía no hay permiso".)
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  // --- Cargar Google Analytics (solo después de aceptar)
  function cargarGA() {
    if (gaCargado) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    gaCargado = true;
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  // --- Enviar un evento (si GA no está cargado, no hace nada)
  function track(nombre, datos) {
    if (gaCargado && typeof window.gtag === 'function') {
      window.gtag('event', nombre, datos || {});
    }
  }
  window.mrsTrack = track; // para usarlo desde otras partes (ej. formulario)

  // --- Medir clics importantes sin tocar cada botón
  function tipoDeLink(href) {
    if (/wa\.me|whatsapp\.com/i.test(href)) return 'click_whatsapp';
    if (/instagram\.com/i.test(href)) return 'click_instagram';
    if (/linkedin\.com/i.test(href)) return 'click_linkedin';
    if (/^mailto:/i.test(href)) return 'click_email';
    return null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var evento = tipoDeLink(href);
    if (!evento) return;
    var texto = (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    // Si el botón está dentro de una tarjeta de plan, mandamos el nombre del plan
    var plan = a.closest('[data-plan]');
    track(evento, {
      link_text: texto,
      link_url: href.split('?')[0],
      ubicacion: plan ? plan.getAttribute('data-plan') : ((a.className || 'link').replace(/\bvisible\b/, '').trim() || 'link'),
      pagina: location.pathname
    });
  }, true);

  // --- Aviso de cookies
  var CSS =
    '.mrs-ck{position:fixed;left:0;right:0;bottom:0;z-index:1000;background:#12161c;color:#c3cad3;' +
    'border-top:1px solid #222a35;padding:1rem 16px;box-shadow:0 -6px 24px rgba(0,0,0,.25);' +
    'font-family:Archivo,system-ui,sans-serif;font-size:.82rem;line-height:1.5;' +
    'display:flex;flex-direction:column;gap:.75rem;' +
    'transform:translateY(100%);transition:transform .35s ease;}' +
    '.mrs-ck.on{transform:none;}' +
    '.mrs-ck p{margin:0;}' +
    '.mrs-ck-btns{display:flex;gap:.5rem;justify-content:flex-end;flex-shrink:0;}' +
    '.mrs-ck button{font:inherit;font-weight:600;font-size:.8rem;border-radius:7px;padding:.55rem 1.2rem;cursor:pointer;transition:all .2s;}' +
    '.mrs-ck .no{background:transparent;color:#8b95a2;border:1px solid #2c3542;}' +
    '.mrs-ck .no:hover{color:#fff;border-color:#8b95a2;}' +
    '.mrs-ck .si{background:#3d6bc4;color:#fff;border:1px solid #3d6bc4;}' +
    '.mrs-ck .si:hover{background:#4f7fd6;}' +
    '@media (min-width:720px){.mrs-ck{flex-direction:row;align-items:center;justify-content:center;gap:2rem;padding:1rem 2rem;}}';

  var aviso = null;

  function cerrarAviso() {
    if (!aviso) return;
    aviso.classList.remove('on');
    var el = aviso;
    aviso = null;
    setTimeout(function () { el.remove(); }, 300);
  }

  function abrirAviso() {
    if (aviso) return;
    if (!document.getElementById('mrs-ck-css')) {
      var st = document.createElement('style');
      st.id = 'mrs-ck-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    aviso = document.createElement('div');
    aviso.className = 'mrs-ck';
    aviso.setAttribute('role', 'dialog');
    aviso.setAttribute('aria-live', 'polite');
    aviso.setAttribute('aria-label', 'Aviso de cookies');
    aviso.innerHTML =
      '<p>Este sitio utiliza cookies para medir las visitas y mejorar tu experiencia de navegación.</p>' +
      '<div class="mrs-ck-btns"><button type="button" class="no">Rechazar</button>' +
      '<button type="button" class="si">Aceptar</button></div>';
    aviso.querySelector('.si').addEventListener('click', function () {
      guardarEleccion('si');
      cargarGA();
      cerrarAviso();
    });
    aviso.querySelector('.no').addEventListener('click', function () {
      guardarEleccion('no');
      // Si ya había aceptado antes en esta visita, le avisamos a Google que deje de guardar cookies
      if (gaCargado) window.gtag('consent', 'update', { analytics_storage: 'denied' });
      cerrarAviso();
    });
    document.body.appendChild(aviso);
    requestAnimationFrame(function () { requestAnimationFrame(function () { aviso && aviso.classList.add('on'); }); });
  }

  // Links con data-cookies reabren el aviso
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-cookies]') : null;
    if (!a) return;
    e.preventDefault();
    abrirAviso();
  });

  // --- Arranque
  var eleccion = leerEleccion();
  if (eleccion === 'si') {
    cargarGA();
  } else if (eleccion !== 'no') {
    // Esperamos un poco para no tapar la primera impresión del sitio
    setTimeout(abrirAviso, 1200);
  }
})();
