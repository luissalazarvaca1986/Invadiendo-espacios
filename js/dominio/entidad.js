// Lo que el bucle necesita saber de cualquier cosa que exista en el tablero.
//
// Capitulos 8 y 12. `Entidad` es la abstraccion: el bucle actualiza entidades y
// no sabe si son invasores, balas o el OVNI. `Colisionable` es el contrato mas
// pequeno que se puede pedir ---dame tu caja--- y esta separado A PROPOSITO:
// hay cosas que ocupan un sitio sin vivir ni avanzar, y entidades que no chocan
// con nada. Juntarlos obligaria a todos a prometer lo que solo algunos cumplen.

'use strict';

// La interfaz de UNA sola cosa. En JavaScript no hay `Protocol`, asi que el
// contrato se comprueba: cumplirlo es saber decir que sitio ocupas.
const Colisionable = {
  loCumple(objeto) { return objeto && typeof objeto.caja === 'function'; },
  metodos: ['caja()'],
};

// Algo que ocupa un sitio y avanza con el tiempo.
//
// Trae escrito lo comun ---vivir, morir, tener caja--- y deja abierto lo que
// cada cual hace distinto. Esa es la diferencia entre una clase abstracta y una
// interfaz, y el capitulo 12 la discute con estas dos delante.
class Entidad {
  constructor(caja) {
    if (new.target === Entidad) {
      throw new TypeError('Entidad es abstracta: no se instancia');
    }
    this._caja = caja;
    this._vivo = true;
  }

  caja() { return this._caja; }
  get vivo() { return this._vivo; }
  morir() { this._vivo = false; }

  // Un paso de tiempo. Lo que eso significa lo decide cada entidad.
  //
  // Es el equivalente de `@abstractmethod`: una subclase que no lo implemente
  // falla al primer turno, no tres oleadas despues.
  avanzar(mundo) {
    throw new TypeError(`${this.constructor.name} no implementa avanzar()`);
  }

  simbolo() { return '?'; }
}
