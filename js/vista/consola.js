// La vista. Pide caja y simbolo, y no sabe que esta dibujando.
//
// Capitulo 27. Siete lineas dibujan el juego entero: los 55 invasores, los
// cuatro bunkeres, las balas, las bombas, las recompensas, el OVNI y el canon.
// Cuando se anadieron las recompensas NO SE TOCO: una recompensa sabe dar caja
// y simbolo, que es lo unico que aqui se pregunta.
//
// Y por eso existe `VistaMuda`, que no dibuja nada. Un diseno se comprueba con
// su segunda implementacion, y esta cabe en cuatro lineas.

'use strict';

class VistaConsola {
  constructor(ancho, alto) { this.ancho = ancho; this.alto = alto; }

  // Devuelve el lienzo como matriz de caracteres. Quien lo pinte es asunto de
  // quien lo pinte: aqui no se toca el DOM.
  componer(partida) {
    const lienzo = [];
    for (let y = 0; y < this.alto; y++) lienzo.push(new Array(this.ancho).fill(' '));

    for (const e of partida.entidades()) {
      const caja = e.caja();
      const simbolo = e.simbolo();
      for (let dx = 0; dx < caja.ancho; dx++) {
        const x = caja.x + dx, y = caja.y;
        if (x >= 0 && x < this.ancho && y >= 0 && y < this.alto) lienzo[y][x] = simbolo;
      }
    }
    return lienzo;
  }
}

// No dibuja. Para medir y para probar.
class VistaMuda {
  componer(partida) { return null; }
}
