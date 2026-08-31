// Lo unico que el juego necesita saber de geometria: cajas que se cortan.
//
// Capitulo 6 del libro. Una colision no es «la bala toca al invasor»: es que
// dos rectangulos se solapan en los dos ejes a la vez. Dicho asi, se comprueba
// con cuatro desigualdades y no hace falta nada mas.

'use strict';

// Rectangulo alineado con los ejes, en celdas del tablero.
//
// Es un OBJETO DE VALOR: dos cajas con los mismos numeros son la misma caja, y
// ninguna se modifica nunca. De ahi que `desplazada` devuelva otra caja en
// lugar de mover esta. Igual que sumar 1 a un 3 no cambia el 3: da un 4.
class Caja {
  constructor(x, y, ancho = 1, alto = 1) {
    this.x = x;
    this.y = y;
    this.ancho = ancho;
    this.alto = alto;
    Object.freeze(this);          // que no se pueda, no solo que no se deba
  }

  get derecha() { return this.x + this.ancho - 1; }
  get abajo()   { return this.y + this.alto - 1; }

  // ¿Se solapan? Cuatro desigualdades, ni una comprobacion mas.
  corta(otra) {
    return this.x <= otra.derecha && otra.x <= this.derecha
        && this.y <= otra.abajo   && otra.y <= this.abajo;
  }

  // Otra caja, no esta movida: los objetos de valor no cambian.
  desplazada(dx = 0, dy = 0) {
    return new Caja(this.x + dx, this.y + dy, this.ancho, this.alto);
  }

  dentroDe(limite) {
    return this.x >= limite.x && this.derecha <= limite.derecha
        && this.y >= limite.y && this.abajo   <= limite.abajo;
  }
}
