// El OVNI. Cruza por arriba y vale mas que nadie.
//
// Y sirve para el aviso del capitulo 9: EL OVNI NO ES UN INVASOR, aunque se le
// parezca. No esta en la formacion, no tiene fila ni columna, no baja al tocar
// el borde, no dispara y no cuenta para despejar la oleada. Cinco de las cosas
// que definen a un invasor, y no cumple ninguna.
//
// Hacerlo subclase de `Invasor` seria heredar por parecido. Hereda de
// `Entidad`, como todo lo demas, y ahi se acaba.

'use strict';

class Ovni extends Entidad {
  constructor(caja, sentido, puntos = 100, carga = null) {
    super(caja);
    this._sentido = sentido;
    this._puntos = puntos;
    this._carga = carga;
  }

  get puntos() { return this._puntos; }
  // El OVNI vale mas que nadie y ademas suele traer algo puesto.
  get carga() { return this._carga; }

  avanzar(mundo) {
    this._caja = this._caja.desplazada(this._sentido, 0);
    if (!this._caja.dentroDe(mundo.limites)) this.morir();
  }

  recibirImpacto() { this.morir(); return true; }
  simbolo() { return '@'; }
}
