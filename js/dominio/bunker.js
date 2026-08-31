// Bunker: un obstaculo que aguanta impactos de los dos bandos.
//
// Y el tercer portador de habilidades (capitulo 26): un bunker con regeneracion
// se repara solo, sin que exista ninguna clase `BunkerQueSeRepara`. La misma
// pieza «regeneracion» sirve al invasor, al canon y a el.

'use strict';

class Bunker extends Entidad {
  constructor(caja, resistencia = 3, habilidad = SIN_HABILIDAD) {
    super(caja);
    this._resistencia = resistencia;
    this._maxima = resistencia;
    this._habilidad = habilidad;
  }

  get resistencia() { return this._resistencia; }

  recibirImpacto() {
    if (this._habilidad.absorbeImpacto(this)) return false;
    this._resistencia -= 1;
    if (this._resistencia <= 0) { this.morir(); return true; }
    return false;
  }

  reparar() {
    if (this.vivo && this._resistencia < this._maxima) this._resistencia += 1;
  }

  avanzar(mundo) { this._habilidad.alAvanzar(this, mundo); }
  simbolo() { return this.vivo ? '=+-'[this._maxima - this._resistencia] : ' '; }
}
