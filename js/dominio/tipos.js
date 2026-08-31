// Tipos propios en lugar de enteros desnudos.
//
// Capitulos 4 y 19. Un `2` no significa nada; `CALAMAR` si. Y TODO LO DE UN
// TIPO CABE EN SU LINEA: la primera version repartia los puntos, la
// resistencia y el simbolo en tres expresiones distintas, y anadir un cuarto
// tipo obligaba a tocar cuatro sitios. Se descubrio midiendolo, no leyendolo,
// y esta contado en el capitulo 14.

'use strict';

class TipoInvasor {
  constructor(valor, nombre, puntos, resistencia, simbolo) {
    this.valor = valor;
    this.nombre = nombre;
    this.puntos = puntos;
    this.resistencia = resistencia;
    this.simbolo = simbolo;
    Object.freeze(this);
  }
  toString() { return this.nombre; }
}

//                              valor nombre       pts aguante simbolo
TipoInvasor.PULPO     = new TipoInvasor(0, 'PULPO',     10, 1, 'W');
TipoInvasor.CANGREJO  = new TipoInvasor(1, 'CANGREJO',  20, 1, 'M');
TipoInvasor.CALAMAR   = new TipoInvasor(2, 'CALAMAR',   30, 1, 'X');
TipoInvasor.ACORAZADO = new TipoInvasor(3, 'ACORAZADO', 50, 2, '#');

const Bando = Object.freeze({ JUGADOR: 'JUGADOR', INVASION: 'INVASION' });

// Como termina una partida. Estados explicitos, no banderas sueltas.
const Desenlace = Object.freeze({
  EN_JUEGO: 'EN_JUEGO',
  SIN_VIDAS: 'SIN_VIDAS',
  FORMACION_ABAJO: 'FORMACION_ABAJO',
  LIMITE_DE_TURNOS: 'LIMITE_DE_TURNOS',
  ABANDONADA: 'ABANDONADA',
});
