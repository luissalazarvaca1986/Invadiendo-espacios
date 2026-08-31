// Un invasor: lo que sabe, lo que sabe hacer y lo que no deja tocar.
//
// Capitulos 3 a 7. Nadie le cambia la posicion desde fuera: se le pide que
// avance. Nadie le pone «muerto»: se le dice que ha recibido un impacto y EL
// decide, porque puede llevar un escudo puesto.

'use strict';

class Invasor extends Entidad {
  constructor(tipo, fila, columna, caja, habilidad = SIN_HABILIDAD, carga = null) {
    if (fila < 0 || columna < 0) {
      throw new RangeError('un invasor nace en un sitio de la formacion');
    }
    super(caja);
    this._tipo = tipo;
    this._fila = fila;
    this._columna = columna;
    this._resistencia = tipo.resistencia;
    this._habilidad = habilidad;
    // Lo que suelta al morir, si lleva algo. El invasor sabe QUE lleva;
    // soltarlo no es cosa suya, porque no ve el tablero (capitulo 29).
    this._carga = carga;
  }

  // --- lo que sabe ------------------------------------------------------
  get tipo() { return this._tipo; }
  get columna() { return this._columna; }
  get fila() { return this._fila; }
  get puntos() { return this._tipo.puntos; }
  get resistencia() { return this._resistencia; }
  get habilidad() { return this._habilidad; }
  // La mejora que transporta, o nada. Solo lo sabe el, y no la usa.
  get carga() { return this._carga; }

  // --- lo que sabe hacer ------------------------------------------------
  // El invasor no decide cuando moverse: lo decide su formacion.
  avanzar(mundo) { this._habilidad.alAvanzar(this, mundo); }

  desplazar(dx = 0, dy = 0) { this._caja = this._caja.desplazada(dx, dy); }

  // Devuelve true si el impacto lo mata. El escudo puede comerselo.
  recibirImpacto() {
    if (this._habilidad.absorbeImpacto(this)) return false;
    this._resistencia -= 1;
    if (this._resistencia <= 0) { this.morir(); return true; }
    return false;
  }

  // Lo llama la habilidad `Regeneracion`, que ya usaban los bunkeres. No hubo
  // que escribir nada nuevo en la habilidad: le vale cualquier portador que
  // sepa repararse, y eso es el capitulo 12 funcionando.
  reparar() {
    if (this.vivo && this._resistencia < this._tipo.resistencia) this._resistencia += 1;
  }

  posicionDeDisparo() {
    const c = this.caja();
    return [c.x, c.abajo + 1];
  }

  simbolo() { return this._tipo.simbolo; }
}
