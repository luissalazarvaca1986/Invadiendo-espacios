// El control: traduce ordenes y hace girar el turno. No dibuja y no decide
// reglas.
//
// Capitulo 27. Fijate en lo que NO hay: ninguna regla del juego. Pregunta
// `enJuego` y obedece; quien sabe cuando termina una partida es el modelo.

'use strict';

class Control {
  constructor(partida, jugador, vista) {
    this._partida = partida;
    this._jugador = jugador;
    this._vista = vista;
  }

  get partida() { return this._partida; }

  // Un turno completo. El ritmo lo pone quien llame: aqui no se espera, porque
  // una espera dentro del bucle haria que medir midiese la espera.
  turno() {
    const p = this._partida;
    if (!p.enJuego) return false;
    for (const orden of this._jugador.decidir(p)) this._aplicar(orden);
    p.avanzar();
    return p.enJuego;
  }

  _aplicar(orden) {
    if (orden === Orden.IZQUIERDA) this._partida.moverCanon(-1);
    else if (orden === Orden.DERECHA) this._partida.moverCanon(1);
    else if (orden === Orden.DISPARAR) this._partida.disparar();
    else if (orden === Orden.SALIR) this._partida.abandonar();
  }
}
