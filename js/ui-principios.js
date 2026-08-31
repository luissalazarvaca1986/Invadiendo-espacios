/*
 * ui-principios.js — el catalogo: que es cada cosa y donde mirarla.
 */
(function (global) {
  'use strict';

  const GRUPOS = [
    ['concepto',  'Los diez conceptos',  'El aparato basico. Cada uno aparece donde el juego lo necesita, no donde tocaba.'],
    ['principio', 'Los cinco principios', 'No son leyes: son criterios con los que discutir una decision. El libro incumple tres a proposito, y lo dice cada vez.'],
    ['patron',    'Los patrones',        'No se presentan como catalogo, sino cuando el juego los pide. Cada uno llega con el dolor que lo justifica delante.'],
  ];

  global.arrancarCatalogo = function () {
    UI.montarArmazon('principios.html');
    const raiz = document.getElementById('catalogo');
    let html = '';
    for (const [grupo, titulo, entradilla] of GRUPOS) {
      html += '<p class="grupo-titulo">' + titulo + '</p>';
      html += '<p class="guia">' + entradilla + '</p>';
      for (const c of CATALOGO.filter(x => x.grupo === grupo)) {
        html += '<div class="ficha g-' + c.grupo + '">'
          + '<div class="ficha-cabecera">'
          + '<span class="ficha-nombre">' + UI.escapar(c.nombre) + '</span>'
          + '<span class="tenue">capítulo ' + c.cap
        + (c.extra ? ' · sin definición numerada, a propósito' : '') + '</span>'
          + '</div>'
          + '<p class="ficha-corta">' + UI.formatear(c.corta) + '</p>'
          + '<p class="ficha-donde">' + UI.formatear(c.donde) + '</p>'
          + '</div>';
      }
    }
    raiz.innerHTML = html;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
