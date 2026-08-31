# -*- coding: utf-8 -*-
"""Tipos propios en lugar de enteros desnudos.

Capitulos 4 y 19. Un `2` no significa nada; `TipoInvasor.CANGREJO` si. Y como
son IntEnum, siguen ocupando lo que ocupa un entero pequeno cuando se guardan
en un `array` o en un `bytes`: nombrar no cuesta memoria.

**Todo lo de un tipo cabe en su linea.** La primera version repartia los
puntos, la resistencia y el simbolo en tres expresiones distintas, y anadir un
cuarto tipo obligaba a tocar cuatro sitios. Lo descubri midiendolo, no
leyendolo: esta contado en el capitulo 14.
"""

from enum import IntEnum


class TipoInvasor(IntEnum):
    """Los de la formacion. Una linea por tipo: valor, puntos, aguante, simbolo."""

    PULPO = (0, 10, 1, "W")
    CANGREJO = (1, 20, 1, "M")
    CALAMAR = (2, 30, 1, "X")
    ACORAZADO = (3, 50, 2, "#")

    def __new__(cls, valor, puntos, resistencia, simbolo):
        obj = int.__new__(cls, valor)
        obj._value_ = valor
        obj.puntos = puntos
        obj.resistencia = resistencia
        obj.simbolo = simbolo
        return obj


class Bando(IntEnum):
    JUGADOR = 0
    INVASION = 1


class Desenlace(IntEnum):
    """Como termina una partida. Estados explicitos, no banderas sueltas."""

    EN_JUEGO = 0
    SIN_VIDAS = 1
    FORMACION_ABAJO = 2
    LIMITE_DE_TURNOS = 3
    ABANDONADA = 4      # el jugador humano se va. Un desenlace, no un fallo
