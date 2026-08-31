// La recompensa que suelta una nave al morir, y que cae hasta el canon.
//
// Capitulo 29. Es la pieza que convierte al jugador en algo que TAMBIEN se
// disena: hasta aqui el canon era el mismo de la primera pantalla a la ultima.
//
// QUIEN SABE QUE, que es la pregunta de todo el libro:
//
//   * La nave sabe QUE lleva encima ---y solo eso: no sabe soltarlo---.
//   * La partida ve a la nave morir y al canon pasar por debajo, asi que es
//     quien crea la recompensa y quien decide que se ha recogido.
//   * La recompensa sabe CAER, y no sabe que hace la mejora que transporta.
//   * El canon sabe PONERSE una mejora, y no sabe de donde vino.
//
// Cuatro piezas y ninguna sabe de mas. Anadir una cuarta mejora no toca ninguna.

'use strict';

class Recompensa extends Entidad {
  constructor(caja, mejora, cada = 3) {
    if (cada <= 0) throw new RangeError('una recompensa que cae cada cero turnos no cae');
    super(caja);
    this._mejora = mejora;
    this._cada = cada;
    this._cuenta = 0;
  }

  get mejora() { return this._mejora; }
  // Cada cuantos turnos baja una fila. Quien quiera calcular si llega a tiempo
  // lo necesita, y no tiene por que mirarme por dentro.
  get cada() { return this._cada; }

  // Baja una fila cada `cada` turnos: mas despacio que una bomba, para que se
  // pueda llegar. Una recompensa inalcanzable es una recompensa que no existe.
  avanzar(mundo) {
    this._cuenta += 1;
    if (this._cuenta < this._cada) return;
    this._cuenta = 0;
    this._caja = this._caja.desplazada(0, 1);
    if (!this._caja.dentroDe(mundo.limites)) this.morir();
  }

  simbolo() { return this._mejora.simbolo; }
}
