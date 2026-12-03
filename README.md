# Martin Romero Studio

Sitio web de [martinromerostudio.com.ar](https://martinromerostudio.com.ar): landing, planes y precios,
página de links para Instagram, y un panel privado para presupuestos y clientes.

Es un sitio 100 % estático (HTML + CSS + JavaScript), publicado con **Cloudflare Workers** (configuración en `wrangler.jsonc`; lo que no debe ser público —`src/`, `scripts/`, `docs/`, `supabase/`— está listado en `.assetsignore`). El único "backend"
es **Supabase** (login, base de datos y una función para crear clientes) y **Formspree** (formulario de contacto).

## Estructura

| Ruta | Qué es |
|---|---|
| `index.html`, `planes.html`, `presupuesto.html` | **Archivos generados.** No se editan a mano (ver "Cómo editar"). |
| `src/` | Las plantillas reales de esas 3 páginas. **Se edita acá.** |
| `assets/precios.json` | **Único lugar donde viven los precios.** |
| `scripts/construir.mjs` | Arma las páginas finales a partir de `src/` + `precios.json`. |
| `panel.html`, `portal.html` | Panel de administración y portal de clientes (privados, `noindex`). |
| `links/index.html` | Página para la bio de Instagram. |
| `404.html`, `gracias.html` | Páginas de error y de agradecimiento. |
| `assets/*.js` | Menú (`nav.js`), nav de sesión (`nav-sesion.js`), analítica con cookies (`analytics.js`), conexión a Supabase (`supabase.js`). |
| `supabase/` | Esquema de la base (`migrations/`), función `crear-cliente` y SQL para verificar la seguridad. |
| `docs/` | Guías: cambio de precios y plan de Supabase. |
| `wrangler.jsonc`, `.assetsignore` | Configuración de Cloudflare: qué carpeta se publica y qué se excluye. |
| `.github/workflows/` | Heartbeat diario a Supabase y verificación de que las páginas estén al día. |

## Cómo editar

1. **Cambiar un precio:** editá el número en `assets/precios.json` y corré
   `node scripts/construir.mjs`. Guía completa: [`docs/GUIA-CAMBIO-DE-PRECIOS.md`](docs/GUIA-CAMBIO-DE-PRECIOS.md).
2. **Cambiar el texto o el diseño de `index`, `planes` o `presupuesto`:** editá el archivo en `src/`
   y corré `node scripts/construir.mjs`. (Si lo editás en la raíz, el próximo build lo pisa.)
3. **El resto de las páginas** (`panel`, `portal`, `links`, `404`, `gracias`) se editan directo.
4. Revisá en el navegador abriendo `index.html` (o con cualquier servidor estático) y subí los cambios.

Se necesita [Node.js](https://nodejs.org) 18 o superior solo para correr el script; el sitio en sí no usa Node.

## Dónde están las claves

- La `publishable key` de Supabase está en `assets/supabase.js` y en el workflow del heartbeat. **Es pública por diseño**:
  lo que protege los datos son las reglas RLS y el login.
- La clave secreta (`service_role`) **nunca** está en el repo: Supabase la inyecta sola dentro de la función `crear-cliente`.
- Nunca subas archivos `.env` ni claves secretas (el `.gitignore` ya los excluye).

## Seguridad

- Reglas y esquema: `supabase/migrations/001_esquema_y_seguridad.sql`.
- Para comprobar que todo siga cerrado: `supabase/verificar-seguridad.sql` (solo lectura).
- Las cuentas de cliente se crean con una contraseña temporal y el portal obliga a cambiarla en el primer ingreso.

## Mantenimiento periódico

- Actualizar `<lastmod>` en `sitemap.xml` cuando cambien las páginas públicas.
- URLs: Cloudflare sirve las páginas sin ".html" (`/planes`, no `/planes.html`). En canonical, sitemap y enlaces usá siempre esa forma.
- Para probar el sitio en tu compu con las mismas reglas que en internet: `npx wrangler dev`.
- Revisar de vez en cuando la versión fija de `@supabase/supabase-js` en `assets/supabase.js`.
