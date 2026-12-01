// PRUEBA DESDE AFUERA: ¿qué puede ver alguien que NO inició sesión?
//
// Cómo usarla:
//   1. Abrí una ventana de incógnito en https://martinromerostudio.com.ar/panel.html
//   2. F12 → pestaña Consola.
//   3. Copiá TODO lo que está debajo de la línea "===" y pegalo en la consola.
//
// Resultado correcto: las 4 líneas dicen "filas visibles = 0".
// Si alguna dice un número mayor que 0, hay una regla abierta: avisá y se cierra.
// (Si no ves nada, activá el nivel "Información" en "Niveles personalizados" de la consola.)
//
// ===============================================================
const { db } = await import('./assets/supabase.js');
const res = [];
for (const t of ['profiles', 'documentos', 'pagos', 'heartbeat']) {
  const r = await db.from(t).select('*').limit(3);
  res.push(t + ': filas visibles = ' + r.data?.length + ' ' + (r.error?.message || ''));
}
res.join('\n')
