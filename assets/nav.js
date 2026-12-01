/*
 * Menú móvil (hamburguesa) de Martin Romero Studio.
 * Todo el aspecto del menú abierto vive en el CSS (clase .mobile-open):
 * acá solo se prende/apaga esa clase. Por eso ya no se rompe al girar el celular
 * o al agrandar la ventana.
 *
 * Se cierra con: el botón, un toque afuera, un link, la tecla Escape,
 * o al pasar a pantalla de escritorio.
 */
(function () {
  'use strict';
  var links = document.getElementById('nav-links');
  var btn = document.querySelector('.hamburger');
  var overlay = document.getElementById('menu-overlay');
  if (!links || !btn) return;

  function estaAbierto() { return links.classList.contains('mobile-open'); }

  function abrir() {
    links.classList.add('mobile-open');
    if (overlay) overlay.classList.add('on');
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', 'Cerrar menú');
  }

  function cerrar(devolverFoco) {
    links.classList.remove('mobile-open');
    if (overlay) overlay.classList.remove('on');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menú');
    if (devolverFoco) btn.focus();
  }

  btn.addEventListener('click', function () { estaAbierto() ? cerrar(true) : abrir(); });
  if (overlay) overlay.addEventListener('click', function () { cerrar(false); });
  links.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a')) cerrar(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && estaAbierto()) cerrar(true);
  });
  // Si la pantalla pasa a escritorio (o se gira el celular), el menú vuelve a su estado normal
  var escritorio = window.matchMedia('(min-width: 681px)');
  var alCambiar = function (e) { if (e.matches) cerrar(false); };
  if (escritorio.addEventListener) escritorio.addEventListener('change', alCambiar);
  else if (escritorio.addListener) escritorio.addListener(alCambiar);
})();
