# -*- coding: utf-8 -*-
"""Reloj del juego. Y la discusion del Singleton.

Capitulo 25. Aqui esta el patron escrito, porque hay que saber escribirlo, y
al lado la razon por la que **en este juego no lo uso**: un singleton es una
variable global con corbata, y en cuanto quise correr dos partidas a la vez
para compararlas ---que es lo que hace el capitulo 32--- las dos compartian
reloj.

Lo que uso es lo de abajo: un reloj normal, que se recibe desde fuera.
"""

import time


class RelojSingleton:
    """El patron, tal cual. Se conserva porque el capitulo lo comenta."""

    _instancia = None

    def __new__(cls):
        if cls._instancia is None:
            cls._instancia = super().__new__(cls)
            cls._instancia._inicio = time.monotonic()
        return cls._instancia

    def transcurrido(self) -> float:
        return time.monotonic() - self._inicio


class Reloj:
    """El que uso. Uno por partida, recibido por el constructor."""

    __slots__ = ("_inicio", "_fuente")

    def __init__(self, fuente=time.monotonic):
        self._fuente = fuente
        self._inicio = fuente()

    def transcurrido(self) -> float:
        return self._fuente() - self._inicio

    def reiniciar(self) -> None:
        self._inicio = self._fuente()


class SinEspera:
    """No espera. Es lo que usan las mediciones y las pruebas."""

    __slots__ = ()

    def esperar(self) -> None:
        pass


class RitmoReal:
    """Espera lo que falte para que el turno dure lo pedido.

    Existe por el jugador humano (capitulo 28): un turno que dura lo que tarde
    la maquina no se puede jugar, y una espera fija se desajusta en cuanto el
    turno cuesta mas. Se mide lo que ha costado y se espera el resto.

    El juego NO lleva esta espera dentro: se le pone por fuera, igual que el
    reloj. Por eso medir sigue costando lo que costaba (capitulo 32).
    """

    __slots__ = ("segundos", "_fuente", "_dormir", "_siguiente")

    def __init__(self, segundos: float = 0.05, fuente=time.monotonic,
                 dormir=time.sleep):
        if segundos < 0:
            raise ValueError("un turno no puede durar menos que nada")
        self.segundos = segundos
        self._fuente = fuente
        self._dormir = dormir
        self._siguiente = fuente()

    def esperar(self) -> None:
        self._siguiente += self.segundos
        falta = self._siguiente - self._fuente()
        if falta > 0:
            self._dormir(falta)
        else:
            # Vamos tarde: no se acumula deuda, se reengancha al presente.
            self._siguiente = self._fuente()


class RelojFalso:
    """Doble de prueba: el tiempo avanza cuando yo lo digo."""

    __slots__ = ("ahora",)

    def __init__(self):
        self.ahora = 0.0

    def __call__(self) -> float:
        return self.ahora

    def avanzar(self, segundos: float) -> None:
        self.ahora += segundos
