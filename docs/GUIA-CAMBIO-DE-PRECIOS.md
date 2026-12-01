# Guía para cambiar precios

Desde ahora los precios viven en **un solo archivo**: [`assets/precios.json`](../assets/precios.json).
Ya no hay que buscar montos en 3 páginas.

## Cambiar un precio (3 pasos)

1. Abrí `assets/precios.json` y cambiá el número. **Sin puntos ni signo `$`**.
   Ejemplo: para que la landing pase a $199.000, dejá `"presencia": 199000`.
2. Corré en la terminal, dentro de la carpeta del proyecto:
   ```bash
   node scripts/construir.mjs
   ```
   El script reescribe `index.html`, `planes.html` y `presupuesto.html` con el precio nuevo en **todos** los lugares
   (tarjetas, preguntas frecuentes, datos para Google, presupuestador, placeholders y totales).
3. Revisá en el navegador y subí los cambios (`index.html`, `planes.html`, `presupuesto.html` **y** `assets/precios.json`).

> Si te olvidás del paso 2, GitHub lo detecta: el chequeo **"Verificar sitio"** falla y te avisa que las páginas están desactualizadas.

## Nombre de cada precio en `precios.json`

| Clave | Servicio | Valor actual |
|---|---|---|
| `presencia` | Plan Presencia (landing page) | $179.000 |
| `negocio` | Plan Negocio (sitio institucional) | $339.000 |
| `catalogo` | Plan Catálogo Smart | $549.000 |
| `webapp` | WebApp (desde) | $599.000 |
| `dominio` | Gestión de dominio | $22.000 |
| `bilingue` | Sitio bilingüe | $85.000 |
| `seccion` | Sección extra | $35.000 |
| `express` | Entrega express | $75.000 |
| `google` | Perfil de Google Business | $65.000 |
| `modulo` | Módulo interactivo (desde) | $45.000 |
| `mantenimiento` | Mantenimiento & Base (por mes) | $18.000 |
| `partner` | Partner Digital Full (por mes) | $38.000 |
| `soporte` | Plan Soporte WebApp (por mes) | $44.000 |

(Si cambiás un valor, actualizá también la columna "Valor actual" de esta tabla.)

## Agregar un servicio nuevo con precio

1. Sumá una clave nueva en `precios.json` (por ejemplo `"logo": 60000`).
2. En el archivo de `src/` donde quieras mostrarlo, escribí el marcador en lugar del número:

   | Escribís | Se convierte en |
   |---|---|
   | `{{precio:logo}}` | `$60.000` |
   | `{{precio_sp:logo}}` | `$ 60.000` (con espacio, como en el presupuestador) |
   | `{{num:logo}}` | `60000` (para `data-price`, `placeholder`, datos para Google, etc.) |

3. Corré `node scripts/construir.mjs`.

> Importante: **editá siempre los archivos de `src/`**, no los de la raíz. `index.html`, `planes.html` y
> `presupuesto.html` se regeneran y tienen un aviso arriba que lo recuerda.

## Qué NO cambia solo (revisá a mano)

- **Descuento por transferencia (10 %):** está escrito en `src/index.html`, `src/planes.html` y `src/presupuesto.html`
  (texto del total y cuentas con `0.9`). Si cambiás el porcentaje, hay que cambiarlo en los tres.
- **Seña (50 % / 50 %):** preguntas frecuentes de `index` y `planes`, bloque "Formas de pago" de `planes` y condiciones de `presupuesto`.
- **Presupuestos ya guardados:** no cambian. Conservan el precio con el que se emitieron aunque cambies la lista.
- **Instagram y otras redes:** si publicaste precios ahí, hay que actualizarlos a mano.
- **Textos que mencionan un precio redondeado** (por ejemplo en redes o en mensajes): buscalos a mano.

## Probar después de cambiar

1. Abrí `planes.html` y mirá que la tarjeta muestre el precio nuevo.
2. Abrí `presupuesto.html`, tildá el servicio y verificá que el total coincida.
3. Buscá el monto viejo en el proyecto: no debería quedar (salvo en esta guía).
