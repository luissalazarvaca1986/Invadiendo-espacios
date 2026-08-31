// La formacion: un objeto, no una lista.
//
// Capitulo 11, y es el ejemplo que mejor justifica el libro entero. La regla
// del borde ---«si ALGUNO toca el lado, TODOS bajan»--- no la puede conocer
// ningun invasor, porque ninguno conoce a los demas. La sabe el conjunto.
//
// Tres cosas sabe que sus miembros no pueden saber:
//   * que si alguno toca el borde, bajan todos;
//   * a que ritmo avanzar, que depende de cuantos quedan vivos;
//   * quien puede disparar: solo el mas bajo de cada columna.
//
// Si no hay conjunto, esos tres conocimientos se quedan sueltos en el bucle de
// la partida ---exactamente donde estaban en el capitulo 2---.

'use strict';

class Formacion {
  constructor(invasores, divisorCadencia = 6) {
    if (!invasores || invasores.length === 0) {
      throw new RangeError('una formacion sin invasores no es una formacion');
    }
    this._invasores = invasores;
    this._sentido = 1;
    this._cuenta = 0;
    this._divisorCadencia = divisorCadencia;
  }

  // --- lo que sabe el conjunto y no sus miembros ------------------------
  get vivos() { return this._invasores.reduce((n, i) => n + (i.vivo ? 1 : 0), 0); }
  get despejada() { return this.vivos === 0; }
  // Turnos entre paso y paso. Cuantos menos quedan, mas deprisa.
  get cadencia() { return 1 + Math.floor(this.vivos / this._divisorCadencia); }
  get sentido() { return this._sentido; }
  get todos() { return this._invasores; }

  filaMasBaja() {
    let m = -1;
    for (const i of this.vivosIter()) m = Math.max(m, i.caja().abajo);
    return m;
  }

  vivosIter() { return this._invasores.filter(i => i.vivo); }

  // El de mas abajo de cada columna: los unicos que pueden disparar.
  tiradores() {
    const porColumna = new Map();
    for (const i of this.vivosIter()) {
      const actual = porColumna.get(i.columna);
      if (!actual || i.caja().abajo > actual.caja().abajo) porColumna.set(i.columna, i);
    }
    return [...porColumna.keys()].sort((a, b) => a - b).map(c => porColumna.get(c));
  }

  // --- lo que sabe hacer ------------------------------------------------
  avanzar(mundo) {
    for (const i of this.vivosIter()) i.avanzar(mundo);
    this._cuenta += 1;
    if (this._cuenta < this.cadencia) return;
    this._cuenta = 0;
    if (this._tocaElBorde(mundo)) {
      this._sentido = -this._sentido;
      for (const i of this._invasores) i.desplazar(0, 1);
    } else {
      for (const i of this._invasores) i.desplazar(this._sentido, 0);
    }
  }

  _tocaElBorde(mundo) {
    for (const i of this.vivosIter()) {
      if (!i.caja().desplazada(this._sentido, 0).dentroDe(mundo.limites)) return true;
    }
    return false;
  }

  impactado(proyectil) {
    const caja = proyectil.caja();
    for (const i of this.vivosIter()) if (i.caja().corta(caja)) return i;
    return null;
  }
}
