// Factory: pedir «la oleada 7» sin saber como se compone.
//
// Capitulo 20. El dolor que resuelve: montar cada oleada a mano dentro de la
// partida, con sus tipos, sus posiciones y su descenso. Y el motivo que de
// verdad decidio sacarla no fue el diseno: era que NO SE PODIA MIRAR LA OLEADA
// 7 SIN JUGAR SEIS. Cualquier cosa que ponga varios segundos entre el cambio y
// el resultado no es una molestia: es lo que hace que dejes de afinar.
//
// Aqui vive ademas TODA LA PROGRESION DE DIFICULTAD (capitulo 30), y en ningun
// otro sitio del juego. Ni la partida, ni el invasor, ni la formacion, ni la
// vista saben que existen las oleadas dificiles.
//
// LA TABLA NO ESTABA AL PRINCIPIO. La primera version daba a la fabrica un
// parametro por habilidad ---`oleadaEscudos`, `oleadaArtilleros`...---.
// Funcionaba. Y al medir cuanto costaba anadir UNA habilidad mas salieron
// SIETE sitios, seis de ellos aqui. Es el defecto del capitulo 14 cometido en
// el capitulo que presume de resolverlo. Con la tabla son tres.

'use strict';

const COLUMNAS = 11;
const FILAS = 5;
const TIPO_POR_FILA = [
  TipoInvasor.CALAMAR, TipoInvasor.CANGREJO, TipoInvasor.CANGREJO,
  TipoInvasor.PULPO, TipoInvasor.PULPO,
];
const DESDE_ACORAZADOS = 3;   // la fila de arriba aguanta dos impactos

// Donde esta un invasor dentro de su formacion.
class Sitio {
  constructor(fila, columna, filas, columnas) {
    this.fila = fila; this.columna = columna;
    this.filas = filas; this.columnas = columnas;
  }
  get arriba() { return this.fila === 0; }
  get abajo() { return this.fila === this.filas - 1; }
}

// LA PROGRESION. El ORDEN es la prioridad: gana la primera regla que encaja, y
// por eso se lee de arriba abajo como una tabla de dificultad y no como un
// arbol de condiciones. Subir o bajar la dificultad es tocar los numeros de la
// izquierda. UNA LINEA DE ESTA TABLA ES UNA DIFICULTAD NUEVA.
const PROGRESION = [
  { desde: 8, nombre: 'escudo y regeneracion', donde: s => s.arriba,
    // Las dos cosas, y sin una clase nueva: una lista de dos.
    poner: n => new Combinada(new Escudo(1), new Regeneracion(90)) },
  { desde: 5, nombre: 'escudo', donde: s => s.arriba,
    poner: n => new Escudo(1) },
  { desde: 4, nombre: 'artillero', donde: s => s.abajo && s.columna % 4 === 0,
    // Cuanto mas avanzada la oleada, mas seguido dispara.
    poner: n => new Artillero(Math.max(10, 30 - 2 * n)) },
  { desde: 6, nombre: 'zigzag', donde: s => s.fila % 2 === 1 && s.columna % 3 === 0,
    poner: n => new Zigzag(Math.max(4, 10 - Math.floor(n / 2)), 2) },
];

// La misma tabla recortada a lo que el juego traia antes de la Parte VII.
const PROGRESION_BASICA = PROGRESION.filter(r => r.nombre === 'escudo');

// Sabe componer una oleada. Es lo unico que sabe.
class FabricaDeOleadas {
  constructor({ columnas = COLUMNAS, filas = FILAS, descensoMaximo = 4,
                oleadaAcorazados = DESDE_ACORAZADOS, progresion = PROGRESION,
                oleadaRecompensas = 1 } = {}) {
    // Los cinco parametros son LAS PERILLAS DE DIFICULTAD del juego, y ahora
    // estan todas juntas en un sitio con nombre. Antes estaban repartidas por
    // el cuerpo de un metodo de la clase central. Nadie las habia reunido; la
    // fabrica las reunio sola.
    this.columnas = columnas;
    this.filas = filas;
    this.descensoMaximo = descensoMaximo;
    this.oleadaAcorazados = oleadaAcorazados;
    this.progresion = progresion;
    this.oleadaRecompensas = oleadaRecompensas;
  }

  // Una habilidad por invasor: la primera regla que encaja.
  _habilidadDe(numero, sitio) {
    for (const regla of this.progresion) {
      if (numero >= regla.desde && regla.donde(sitio)) return regla.poner(numero);
    }
    return SIN_HABILIDAD;
  }

  // Quien lleva recompensa. Dos por oleada, y siempre los mismos dos para la
  // misma oleada: una partida tiene que poder repetirse igual (capitulo 31), y
  // por eso aqui NO ENTRA EL AZAR.
  _cargaDe(numero, sitio) {
    if (numero < this.oleadaRecompensas) return null;
    const portadores = [(numero * 2) % this.filas, (numero * 3 + 1) % this.filas];
    const columnas = [(numero * 5) % this.columnas, (numero * 7 + 2) % this.columnas];
    for (let n = 0; n < portadores.length; n++) {
      if (sitio.fila === portadores[n] && sitio.columna === columnas[n]) {
        return MEJORAS[(numero + n) % MEJORAS.length];
      }
    }
    return null;
  }

  crear(numero) {
    const descenso = Math.min(numero - 1, this.descensoMaximo);
    const invasores = [];
    for (let fila = 0; fila < this.filas; fila++) {
      let tipo = TIPO_POR_FILA[fila % TIPO_POR_FILA.length];
      if (fila === 0 && numero >= this.oleadaAcorazados) tipo = TipoInvasor.ACORAZADO;
      for (let col = 0; col < this.columnas; col++) {
        const sitio = new Sitio(fila, col, this.filas, this.columnas);
        invasores.push(new Invasor(
          tipo, fila, col,
          new Caja(2 + col * 3, 1 + fila * 2 + descenso),
          this._habilidadDe(numero, sitio),
          this._cargaDe(numero, sitio)));
      }
    }
    return new Formacion(invasores);
  }
}
