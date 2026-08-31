// Lo que vuela: la bala del canon y la bomba del invasor.
//
// Las dos hacen lo mismo con signo distinto, y ese es justo el motivo de que
// compartan clase base en lugar de heredar una de otra (capitulo 9).
//
// Y aqui esta una decision que el capitulo 29 discute: QUIEN DECIDE SI UN
// PROYECTIL SOBREVIVE AL IMPACTO ES EL PROYECTIL, no quien resuelve el choque.
// La partida ve a los dos y decide QUIEN recibe el golpe (capitulo 6); que pasa
// despues con el proyectil solo lo sabe el proyectil, porque solo el sabe si
// atraviesa. Sin eso haria falta un `if` por tipo de bala en el sitio mas
// transitado del juego.

'use strict';

class Proyectil extends Entidad {
  constructor(caja, dy, bando) {
    super(caja);
    this._dy = dy;
    this._bando = bando;
  }

  get bando() { return this._bando; }

  // Ha dado en algo. Por omision, ahi se acaba el viaje.
  impactar() { this.morir(); }

  avanzar(mundo) {
    this._caja = this._caja.desplazada(0, this._dy);
    if (!this._caja.dentroDe(mundo.limites)) this.morir();
  }
}

// Sube. La dispara el canon.
class Bala extends Proyectil {
  constructor(x, y, velocidad = 3) {
    super(new Caja(x, y), -1, Bando.JUGADOR);
    this._velocidad = velocidad;
  }
  get velocidad() { return this._velocidad; }

  avanzar(mundo) {
    for (let i = 0; i < this._velocidad; i++) {
      if (!this.vivo) return;
      this._caja = this._caja.desplazada(0, -1);
      if (!this._caja.dentroDe(mundo.limites)) { this.morir(); return; }
      mundo.resolverImpactos(this);
    }
  }
  simbolo() { return '|'; }
}

// No se para en el primero: atraviesa unos cuantos y luego se agota.
//
// Es la prueba mas clara de que `impactar()` tenia que ser del proyectil: esta
// clase NO ANADE UN SOLO `if` en ninguna otra parte del juego, que es la
// definicion operativa de abierto/cerrado (capitulo 14).
class BalaPerforante extends Bala {
  constructor(x, y, velocidad = 3, atraviesa = 3) {
    super(x, y, velocidad);
    this._atraviesa = atraviesa;
  }
  get atraviesa() { return this._atraviesa; }

  impactar() {
    // POSCONDICION del capitulo 15: esto tiene que terminar muriendo.
    // Una bala que atraviese siempre no despeja la oleada: la vacia.
    this._atraviesa -= 1;
    if (this._atraviesa <= 0) this.morir();
  }
  simbolo() { return 'I'; }
}

// Baja. La sueltan los invasores.
class Bomba extends Proyectil {
  constructor(x, y) { super(new Caja(x, y), 1, Bando.INVASION); }
  avanzar(mundo) {
    super.avanzar(mundo);
    if (this.vivo) mundo.resolverImpactos(this);
  }
  simbolo() { return '!'; }
}
