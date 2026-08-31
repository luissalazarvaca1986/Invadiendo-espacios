// Un jugador es un CONTRATO, no una persona.
//
// Capitulo 28. El bucle no habla con un automata ni con un humano: habla con
// «un jugador», que es un contrato de un solo metodo. Sustituir uno por otro es
// una linea en el punto de entrada, y no hubo que tocar ni la partida, ni la
// vista, ni la formacion, ni el bucle.

'use strict';

class Jugador {
  // Ordenes de este turno, en el orden en que deben aplicarse.
  decidir(partida) { throw new TypeError(`${this.constructor.name} no implementa decidir()`); }
}

// El jugador humano, entero. Y no son seis lineas porque yo sea rapido: son
// seis lineas porque tres decisiones tomadas mucho antes se juntan aqui ---el
// contrato, el bucle que pide varias ordenes por turno, y la traduccion de
// teclas ya resuelta---. Lo que la cifra mide no es este capitulo: son los tres
// anteriores.
class Humano extends Jugador {
  constructor(fuente, adaptador = null) {
    super();
    this._fuente = fuente;
    this._adaptador = adaptador || new AdaptadorTeclado();
  }
  decidir(partida) {
    return this._fuente.teclas()
      .map(t => this._adaptador.traducir(t))
      .filter(o => o !== Orden.NADA);
  }
}

// El automata: decide donde apuntar y esquiva bombas. Con la misma semilla
// juega dos veces la misma partida, y es lo que permite medir.
//
// Es tambien un adaptador que no parece uno: traduce «lo que decidiria un
// jugador» al idioma del juego, igual que el teclado traduce «lo que pulso una
// persona». Por eso el control no distingue entre una partida jugada por
// alguien y una jugada por el.
class Automata extends Jugador {
  decidir(partida) {
    const canon = partida.canon;
    if (!canon.vivo) return [];
    const x = canon.x;

    // Esquivar tiene prioridad: una bomba a punto de caer encima.
    const peligro = partida.proyectiles.find(p =>
      p.vivo && p.bando === Bando.INVASION
      && Math.abs(p.caja().x - x) <= 1 && p.caja().y > 14);
    if (peligro) {
      const haciaDerecha = peligro.caja().x <= x;
      return [haciaDerecha ? Orden.DERECHA : Orden.IZQUIERDA];
    }

    // Recoger lo que cae, si esta cerca.
    const premio = partida.recompensas.find(r => r.vivo);
    if (premio) {
      const dx = premio.caja().x - x;
      if (dx !== 0) return [dx > 0 ? Orden.DERECHA : Orden.IZQUIERDA];
      return [Orden.DISPARAR];
    }

    // Si no, apuntar al tirador mas cercano y disparar cuando este alineado.
    const objetivos = partida.formacion.tiradores();
    if (!objetivos.length) return [];
    const objetivo = objetivos.reduce((m, i) =>
      Math.abs(i.caja().x - x) < Math.abs(m.caja().x - x) ? i : m);
    const dx = objetivo.caja().x - x;
    if (dx === 0) return [Orden.DISPARAR];
    return [dx > 0 ? Orden.DERECHA : Orden.IZQUIERDA];
  }
}
