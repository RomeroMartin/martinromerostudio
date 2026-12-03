#!/usr/bin/env node
/*
 * Construye las páginas finales (index, planes, presupuesto) a partir de:
 *   - src/*.html           → las páginas "plantilla", con marcadores {{...}} en lugar de precios
 *   - assets/precios.json  → la ÚNICA lista de precios
 *
 * Uso:
 *   node scripts/construir.mjs          → escribe index.html, planes.html y presupuesto.html
 *   node scripts/construir.mjs --check  → no escribe nada; falla si las páginas no están al día
 *
 * Marcadores disponibles dentro de src/*.html:
 *   {{precio:presencia}}     →  $179.000
 *   {{precio_sp:presencia}}  →  $ 179.000   (con espacio, como en el presupuestador)
 *   {{num:presencia}}        →  179000      (para data-price, placeholders, etc.)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const soloVerificar = process.argv.includes('--check');
const PAGINAS = ['index.html', 'planes.html', 'presupuesto.html'];

const { precios } = JSON.parse(fs.readFileSync(path.join(raiz, 'assets/precios.json'), 'utf8'));
const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const AVISO = '<!-- ARCHIVO GENERADO: no lo edites acá. Editá src/%s y corré "node scripts/construir.mjs". Precios en assets/precios.json -->';

let errores = 0;
for (const pagina of PAGINAS) {
  const origen = fs.readFileSync(path.join(raiz, 'src', pagina), 'utf8');
  const sinUsar = [];
  let html = origen.replace(/\{\{(precio|precio_sp|num|suma):([a-z_+]+)\}\}/g, (m, tipo, id) => {
    const partes = id.split('+');
    if (tipo === 'suma' && partes.every(k => typeof precios[k] === 'number')) {
      return '$' + miles(partes.reduce((t, k) => t + precios[k], 0));
    }
    const valor = tipo === 'suma' ? undefined : precios[id];
    if (typeof valor !== 'number') { sinUsar.push(m); return m; }
    if (tipo === 'precio') return '$' + miles(valor);
    if (tipo === 'precio_sp') return '$ ' + miles(valor);
    return String(valor);
  });
  if (sinUsar.length) {
    console.error(`✗ ${pagina}: marcadores con un precio que no existe en precios.json → ${[...new Set(sinUsar)].join(', ')}`);
    errores++; continue;
  }
  // El aviso va justo después del <!DOCTYPE html>
  html = html.replace(/^(<!DOCTYPE html>\r?\n)/i, `$1${AVISO.replace('%s', pagina)}\n`);

  const destino = path.join(raiz, pagina);
  const actual = fs.existsSync(destino) ? fs.readFileSync(destino, 'utf8') : null;
  if (soloVerificar) {
    if (actual !== html) { console.error(`✗ ${pagina} está desactualizado. Corré: node scripts/construir.mjs`); errores++; }
    else console.log(`✓ ${pagina} al día`);
  } else {
    if (actual !== html) fs.writeFileSync(destino, html);
    console.log(actual !== html ? `✎ ${pagina} actualizado` : `= ${pagina} sin cambios`);
  }
}
process.exit(errores ? 1 : 0)
