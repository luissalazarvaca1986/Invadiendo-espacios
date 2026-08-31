// Strategy: como dispara la invasion.
//
// Capitulo 21. El dolor que resuelve: sin esto, cambiar la forma de disparar
// obliga a tocar el bucle de la partida, y las tres formas conviven en un
// condicional que crece con cada idea nueva ---y peor: el estado de UNA rama
// (`_restantes`, `_elegido`, que solo usa la rafaga) acaba siendo atributo de
// la partida. Dos de las 52 variables del capitulo 2 volviendo por la puerta
// de atras.
//
// Es el principio abierto/cerrado (capitulo 14) hecho codigo: una cuarta forma
// de disparar es una clase nueva, y ninguna de las tres anteriores se abre.

'use strict';

class EstrategiaDisparo {
  constructor() {
    if (new.target === EstrategiaDisparo) {
      throw new TypeError('EstrategiaDisparo es un contrato: se implementa');
    }
  }
  // Elige que invasor dispara este turno, o ninguno.
  elegir(tiradores, canonX, azar) {
    throw new TypeError(`${this.constructor.name} no implementa elegir()`);
  }
}
EstrategiaDisparo.nombre_ = '?';

// La del arcade: uno cualquiera de los de abajo.
class AlAzar extends EstrategiaDisparo {
  elegir(tiradores, canonX, azar) {
    if (!tiradores.length) return null;
    return tiradores[azar.entero(tiradores.length)];
  }
}
AlAzar.nombre_ = 'azar';

// Cruel: el mas cercano a la columna del canon.
class ALaColumna extends EstrategiaDisparo {
  elegir(tiradores, canonX, azar) {
    if (!tiradores.length) return null;
    return tiradores.reduce((mejor, i) =>
      Math.abs(i.caja().x - canonX) < Math.abs(mejor.caja().x - canonX) ? i : mejor);
  }
}
ALaColumna.nombre_ = 'columna';

// Concentra varios turnos seguidos en la misma columna.
//
// Fijate en que SE LLEVA SU ESTADO CONSIGO: `_restantes` y `_elegido` viven
// aqui y no en la partida. Era la mitad del problema.
class EnRafaga extends EstrategiaDisparo {
  constructor(largo = 3) { super(); this._largo = largo; this._restantes = 0; this._elegido = null; }
  elegir(tiradores, canonX, azar) {
    if (!tiradores.length) return null;
    if (this._restantes <= 0 || !tiradores.includes(this._elegido)) {
      this._elegido = tiradores[azar.entero(tiradores.length)];
      this._restantes = this._largo;
    }
    this._restantes -= 1;
    return this._elegido;
  }
}
EnRafaga.nombre_ = 'rafaga';

// Una estrategia falsa de tres lineas, que hace la partida predecible en la
// parte que mas ruido metia. No es un apano: es una implementacion legitima del
// mismo contrato, y por eso vale como doble de prueba (capitulo 26).
class SiempreElPrimero extends EstrategiaDisparo {
  elegir(tiradores, canonX, azar) { return tiradores.length ? tiradores[0] : null; }
}
SiempreElPrimero.nombre_ = 'el primero';

const ESTRATEGIAS = {
  azar: () => new AlAzar(),
  columna: () => new ALaColumna(),
  rafaga: () => new EnRafaga(),
  'el primero': () => new SiempreElPrimero(),
};
