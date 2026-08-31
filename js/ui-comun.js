/*
 * ui-comun.js — Presentacion. No decide nada del juego: solo escribe en
 * pantalla.
 * ========================================================================
 * Es la vista de esta pagina, y cumple lo mismo que la del juego: pide lo que
 * necesita y no sabe que hay detras. Todo se dibuja con caracteres. No hay
 * imagenes, ni tipografias descargadas, ni dependencias.
 */

(function (global) {
  'use strict';
  const UI = global.UI = {};

  UI.REPO = 'https://github.com/luissalazarvaca1986/Invadiendo-espacios';

  UI.escapar = s => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  UI.numero = n => (typeof n === 'number' ? n.toLocaleString('es-ES') : String(n));

  const PAGINAS = [
    { archivo: 'index.html', texto: 'jugar' },
    { archivo: 'principios.html', texto: 'los 23 conceptos' },
  ];

  // El titulo es TEXTO NORMAL, no arte de caracteres. El arte compuesto
  // depende de que la fuente tenga el glifo exacto y de que todos midan igual,
  // y en un movil eso no se cumple: se sustituyen glifos y el dibujo se parte.
  // Es la misma razon por la que el tablero solo usa ASCII de 7 bits.
  const BANNER = 'INVADIENDO ESPACIOS';

  UI.cabecera = function (paginaActiva) {
    return '<header class="principal"><div class="envoltura">'
      + '<p class="banner">' + UI.escapar(BANNER) + '</p>'
      + '<pre class="arranque compacto">'
      + 'orientacion a objetos con Space Invaders · <span class="ok">el invasor eres tu</span>\n'
      + 'codigo del libro de Luis Alfonso Salazar Vaca · <a href="' + UI.REPO + '">' + UI.REPO + '</a>\n'
      + 'sin dependencias · sin compilar · <span class="ok">tambien funciona abriendo el archivo desde el disco</span>'
      + '</pre>'
      + '<nav class="paginas">'
      + PAGINAS.map(p => '<a href="' + p.archivo + '"'
          + (p.archivo === paginaActiva ? ' class="activa"' : '') + '>' + p.texto + '</a>').join('')
      + '<a href="' + UI.REPO + '/tree/python">el mismo juego en python</a>'
      + '</nav></div></header>';
  };

  UI.pie = function () {
    return '<footer class="principal"><div class="envoltura">'
      + '<p>Este es el mismo diseño del libro, traducido a JavaScript. Las clases se llaman '
      + 'igual y hacen lo mismo: si el diseño no sobreviviera al cambio de lenguaje, esta '
      + 'página no existiría. La rama <code>python</code> tiene el original.</p>'
      + '<p><strong>La interfaz es deliberadamente pobre.</strong> Una letra por invasor, una '
      + 'barra por bala. Todo lo que apareciera en pantalla sin servir a la pregunta de quién '
      + 'sabe qué competiría con ella. De la interfaz visual se ocupa el cuarto libro de la '
      + 'serie; este llega hasta la frontera y la deja trazada.</p>'
      + '<p class="tenue">Sin dependencias, sin analítica, sin peticiones a la red. '
      + 'Todo ocurre en esta pestaña.</p>'
      + '</div></footer>';
  };

  UI.montarArmazon = function (paginaActiva) {
    document.body.insertAdjacentHTML('afterbegin', UI.cabecera(paginaActiva));
    document.body.insertAdjacentHTML('beforeend', UI.pie());
  };

  /* ---------- Dibujar contando columnas, no confiando en la fuente ----------
   *
   * Dibujar rejillas con texto se apoya en una promesa que no siempre se
   * cumple: que todos los caracteres midan lo mismo. En un movil se rompe ---un
   * glifo que la fuente sustituye por otro de distinto ancho, una negrita con
   * distinto avance--- y el tablero deja de ser una rejilla.
   *
   * Aqui no se confia. Cada caracter va en su propia caja de UNA columna
   * exacta. La rejilla la garantiza la maquetacion, no las metricas de la
   * fuente. Y solo ASCII de 7 bits: nada de caracteres de caja.
   */
  UI.pintarTablero = function (elemento, lienzo, claseDe) {
    if (!elemento) return;
    let html = '';
    for (let y = 0; y < lienzo.length; y++) {
      if (y) html += '\n';
      for (let x = 0; x < lienzo[y].length; x++) {
        const c = lienzo[y][x];
        const clase = c === ' ' ? '' : (claseDe(c) || '');
        html += clase ? '<i class="' + clase + '">' + UI.escapar(c) + '</i>'
                      : '<i>' + UI.escapar(c) + '</i>';
      }
    }
    elemento.innerHTML = html;
  };

  // Un formateador minimo para las fichas del catalogo: nada de dependencias
  // para dos marcas. Se escapa PRIMERO y se marca despues, para que el texto
  // no pueda inyectar etiquetas.
  UI.formatear = function (texto) {
    return UI.escapar(texto)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  };

  UI.pronto = fn => new Promise(res => setTimeout(() => res(fn()), 20));

})(typeof globalThis !== 'undefined' ? globalThis : this);
