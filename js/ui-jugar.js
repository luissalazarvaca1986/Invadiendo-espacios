/*
 * ui-jugar.js — la partida en la pagina.
 * ========================================================================
 * Esto es CONTROL y VISTA, y nada mas. No hay una sola regla del juego aqui:
 * si quieres saber cuando termina una partida, esta en `partida.js`, que es
 * donde tiene que estar (capitulo 27).
 */

(function (global) {
  'use strict';

  const ANCHO = 44, ALTO = 24;
  const $ = id => document.getElementById(id);

  let partida, control, vista, registro, teclado, jugador, repositorio;
  let animacion = null, ultimo = 0, jugando = false;
  let msPorTurno = 90;

  // Un color por clase de cosa. La forma la da la letra; esto solo ayuda a
  // seguirla con la vista.
  const CLASES = {
    'W': 'e-invasor', 'M': 'e-invasor', 'X': 'e-invasor', '#': 'e-acorazado',
    'A': 'e-canon', '|': 'e-bala', 'I': 'e-bala', '!': 'e-bomba',
    '=': 'e-bunker', '+': 'e-bunker', '-': 'e-bunker', '@': 'e-ovni',
    'D': 'e-premio', 'R': 'e-premio', 'P': 'e-premio',
  };

  // ------------------------------------------------------------------
  //  Montar una partida. Esto es LA RAIZ DE COMPOSICION de esta pagina:
  //  el unico sitio que conoce todas las piezas a la vez, porque es quien
  //  las monta. Nadie depende de el, y por eso el resto no conoce a nadie.
  // ------------------------------------------------------------------
  function nuevaPartida() {
    detener();
    const semilla = parseInt($('semilla').value, 10) || 0;
    const estrategia = ESTRATEGIAS[$('estrategia').value]();
    const oleada = Math.max(1, parseInt($('oleada').value, 10) || 1);

    partida = new Partida({ semilla, estrategia, turnosMaximos: 20000 });
    // Empezar en la oleada que se pida, para poder mirar la 7 sin jugar seis.
    if (oleada > 1) {
      partida.oleada = oleada;
      partida.formacion = partida.fabrica.crear(oleada);
    }

    registro = new RegistroDePrincipios();
    registro.engancharA(partida);     // Observer: el juego no sabe que existe
    registro.alArrancar(partida);

    jugador = $('quien').value === 'humano' ? new Humano(teclado) : new Automata();
    vista = new VistaConsola(ANCHO, ALTO);
    control = new Control(partida, jugador, vista);

    // El repositorio se SUSCRIBE al fin de partida. La partida no sabe que
    // existe un almacen: solo publica que ha terminado (capitulos 22 y 24).
    partida.sucesos.suscribir(Suceso.PARTIDA_TERMINADA, d => {
      repositorio.anotar(d.puntuacion, d.oleada);
      registro.marcadorAnotado(partida.turno, repositorio, d.puntuacion);
      pintarMarcadores();
    });

    pintar();
    pintarMarcadores();
    arrancar();
  }

  function arrancar() {
    if (animacion) return;
    jugando = true;
    ultimo = 0;
    $('jugar').textContent = 'pausa';
    animacion = requestAnimationFrame(cuadro);
  }

  function detener() {
    if (animacion) cancelAnimationFrame(animacion);
    animacion = null; jugando = false;
    const b = $('jugar'); if (b) b.textContent = 'continuar';
  }

  // El ritmo se pone POR FUERA del bucle, y por eso medir sigue costando lo
  // que costaba: una espera dentro del bucle mediria la espera (capitulo 28).
  function cuadro(ahora) {
    animacion = requestAnimationFrame(cuadro);
    if (ahora - ultimo < msPorTurno) return;
    ultimo = ahora;

    // Antes del turno, mirar que teclas se van a traducir. El control no
    // informa a nadie: se le mira desde fuera, como al resto.
    if (jugador instanceof Humano) {
      const pendiente = teclado.ultimaTraducida;
      if (pendiente) {
        registro.ordenTraducida(partida.turno, pendiente.tecla, pendiente.orden);
        teclado.ultimaTraducida = null;
      }
    }
    const sigue = control.turno();
    registro.observar(partida);       // mirar desde fuera, sin participar
    pintar();
    if (!sigue) { detener(); $('jugar').textContent = 'nueva partida'; }
  }

  // ------------------------------------------------------------------
  //  Pintar. Pide caja y simbolo, como la vista del juego.
  // ------------------------------------------------------------------
  function pintar() {
    UI.pintarTablero($('tablero'), vista.componer(partida), c => CLASES[c]);

    const mejoras = partida.canon.mejoras();
    $('marcador').innerHTML =
        'puntos <b>' + UI.numero(partida.puntuacion) + '</b>'
      + '<span>oleada <b>' + partida.oleada + '</b></span>'
      + '<span>vidas <b>' + partida.canon.vidas + '</b></span>'
      + '<span>invasores <b>' + partida.formacion.vivos + '</b></span>'
      + '<span>turno <b>' + UI.numero(partida.turno) + '</b></span>'
      + '<span class="armas">arma <b>' + (mejoras.length ? mejoras.join(' + ') : 'básica') + '</b></span>'
      + (partida.enJuego ? '' : '<span class="armas">— ' + partida.desenlace + '</span>');

    pintarPrincipios();
  }

  function pintarMarcadores() {
    const tabla = repositorio.mejores();
    $('marcadores').innerHTML = tabla.length
      ? tabla.map((m, i) => '<li><span class="pr-turno">' + String(i + 1).padStart(2, '0')
          + '</span> <b>' + UI.numero(m.puntos) + '</b> pts · oleada ' + m.oleada + '</li>').join('')
      : '<li class="tenue">todavía no has terminado ninguna partida</li>';
  }

  function pintarPrincipios() {
    const lista = registro.ultimas(40).map(e =>
      '<li class="g-' + e.grupo + '">'
      + '<span class="pr-turno">' + String(e.turno).padStart(5, '0') + '</span> '
      + '<span class="pr-nombre">' + UI.escapar(e.nombre) + '</span>'
      + '<span class="pr-cap"> · cap. ' + e.cap + '</span> '
      + '<span class="pr-sujeto">(' + UI.escapar(e.sujeto) + ')</span>'
      + (e.nota ? '<span class="pr-nota">' + UI.formatear(e.nota) + '</span>' : '')
      + '</li>').join('');
    $('principios').innerHTML = lista || '<li class="tenue">aún no ha pasado nada</li>';

    $('cuenta').innerHTML = CATALOGO.map(c => {
      const n = registro.cuenta[c.clave] || 0;
      return '<span class="' + (n ? 'visto' : '') + '">' + UI.escapar(c.nombre)
           + (n ? ' <b>×' + n + '</b>' : '') + '</span>';
    }).join('');
  }

  // ------------------------------------------------------------------
  global.arrancarJuego = function () {
    UI.montarArmazon('index.html');

    // La fuente de teclas: LEER y TRADUCIR son dos oficios (capitulo 28).
    // Esta lee del navegador; el adaptador traduce. Se pueden probar aparte.
    teclado = new TecladoNavegador(window);
    // El almacen de esta version. En la de escritorio, un archivo; en las
    // mediciones, `EnMemoria`. El juego no distingue: pide «anotar».
    repositorio = new EnNavegador();

    $('nueva').addEventListener('click', nuevaPartida);
    $('jugar').addEventListener('click', () => {
      if (!partida.enJuego) return nuevaPartida();
      jugando ? detener() : arrancar();
    });
    $('velocidad').addEventListener('input', e => {
      msPorTurno = 210 - parseInt(e.target.value, 10);
      $('velocidad-txt').textContent = Math.round(1000 / msPorTurno) + ' turnos/s';
    });
    for (const id of ['quien', 'estrategia', 'semilla', 'oleada']) {
      $(id).addEventListener('change', nuevaPartida);
    }
    // Botones tactiles: otro adaptador, y el juego no se entera.
    for (const [id, orden] of [['izq', Orden.IZQUIERDA], ['der', Orden.DERECHA],
                               ['fuego', Orden.DISPARAR]]) {
      const b = $(id);
      const usar = e => { e.preventDefault(); control._aplicar(orden); pintar(); };
      b.addEventListener('touchstart', usar, { passive: false });
      b.addEventListener('mousedown', usar);
    }

    $('velocidad-txt').textContent = Math.round(1000 / msPorTurno) + ' turnos/s';
    nuevaPartida();
  };

})(typeof globalThis !== 'undefined' ? globalThis : this);
