// El azar, y por que entra por el constructor.
//
// Capitulo 26. Si la partida se fabricara su propio generador, dos ejecuciones
// del mismo juego darian partidas distintas: no se podria repetir una para
// verla otra vez, ni comparar dos versiones sobre la misma partida, ni escribir
// una prueba que dependa de lo que hace la invasion.
//
// DETERMINISMO NO ES LO CONTRARIO DE AZAR. El juego sigue siendo impredecible
// ---la invasion dispara donde no esperas---; lo que cambia es que esa
// aleatoriedad es REPETIBLE. La primera es una propiedad del juego y hace
// falta; la segunda es una propiedad del programa y no hace ninguna.

'use strict';

// mulberry32: pequeno, rapido y con una sola linea de estado. No pretende ser
// criptografico; pretende dar la misma secuencia para la misma semilla.
class Azar {
  constructor(semilla = 0) {
    this.semilla = semilla >>> 0;
    this._estado = (semilla + 0x6d2b79f5) >>> 0;
  }

  random() {
    let t = (this._estado += 0x6d2b79f5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  entero(n) { return Math.floor(this.random() * n); }
}
