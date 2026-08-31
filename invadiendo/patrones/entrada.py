# -*- coding: utf-8 -*-
"""Adapter: que cada mando hable su idioma y el juego entienda uno solo.

Capitulo 23. El dolor que resuelve: el teclado da caracteres, un mando daria
codigos de boton y una pantalla tactil daria coordenadas. Si el juego los
conoce a los tres, cada aparato nuevo lo abre.

Aqui hay DOS cosas distintas y conviene no confundirlas (capitulo 28):

  * Un **adaptador** traduce: de una tecla a una `Orden`. No lee nada.
  * Una **fuente** lee: da las teclas que hay ahora mismo. No traduce nada.

Separarlas es lo que permite probar al jugador humano sin un teclado delante:
se le da una fuente de mentira que devuelve las teclas que uno quiera.

Nota sobre la palabra «orden». Aqui significa *instruccion de entrada* ---una
pulsacion convertida en intencion---, no un mandato a una persona. La
narracion del libro habla de liderar, no de mandar; esto es vocabulario
tecnico del patron y por eso se queda como esta.
"""

import os
import sys
from enum import Enum, auto
from typing import Tuple


class Orden(Enum):
    """El unico idioma que el juego entiende."""

    IZQUIERDA = auto()
    DERECHA = auto()
    DISPARAR = auto()
    SALIR = auto()
    NADA = auto()


#  Las flechas no son una tecla: son tres caracteres, `ESC [ D`. Y esa `D`
#  final es, ella sola, la tecla de mover a la derecha. Si se leen sueltas,
#  la flecha IZQUIERDA mueve a la DERECHA. Se agrupan en la fuente, que es
#  quien lee, y aqui llegan ya como una sola tecla.
FLECHA_IZQUIERDA = "\x1b[D"
FLECHA_DERECHA = "\x1b[C"


class AdaptadorTeclado:
    """Traduce teclas a ordenes. Es lo unico que sabe de teclas."""

    MAPA = {
        "a": Orden.IZQUIERDA, "h": Orden.IZQUIERDA,
        "d": Orden.DERECHA, "l": Orden.DERECHA,
        " ": Orden.DISPARAR, "j": Orden.DISPARAR,
        "q": Orden.SALIR, "\x1b": Orden.SALIR,
        FLECHA_IZQUIERDA.lower(): Orden.IZQUIERDA,
        FLECHA_DERECHA.lower(): Orden.DERECHA,
    }

    def traducir(self, tecla: str) -> Orden:
        return self.MAPA.get(tecla.lower(), Orden.NADA)


class AdaptadorMando:
    """Traduce codigos de boton. El juego no nota la diferencia."""

    MAPA = {14: Orden.IZQUIERDA, 15: Orden.DERECHA,
            0: Orden.DISPARAR, 9: Orden.SALIR}

    def traducir(self, boton: int) -> Orden:
        return self.MAPA.get(boton, Orden.NADA)


class AdaptadorTactil:
    """Traduce un toque a una orden segun donde caiga."""

    def __init__(self, ancho: int):
        self._ancho = ancho

    def traducir(self, x: int) -> Orden:
        if x < self._ancho // 3:
            return Orden.IZQUIERDA
        if x > 2 * self._ancho // 3:
            return Orden.DERECHA
        return Orden.DISPARAR


# ----------------------------------------------------------------------
#  Fuentes: de donde salen las teclas. No traducen; solo leen.
# ----------------------------------------------------------------------
class FuenteDeTeclas:
    """Contrato minimo: dime que teclas hay ahora, y no me hagas esperar.

    Un juego por turnos que se bloquea esperando una tecla deja de ser un
    juego: la formacion tiene que seguir bajando aunque nadie toque nada.
    """

    def teclas(self) -> Tuple[str, ...]:
        return ()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False


class TecladoGuardado(FuenteDeTeclas):
    """Doble de prueba: devuelve las teclas que se le hayan dejado puestas.

    Con esto se prueba al jugador humano sin teclado, sin terminal y sin
    tiempo real. Es el mismo truco que `RelojFalso` (capitulo 25).
    """

    def __init__(self, *tandas: Tuple[str, ...]):
        self._tandas = list(tandas)

    def poner(self, *teclas: str) -> None:
        self._tandas.append(tuple(teclas))

    def teclas(self) -> Tuple[str, ...]:
        return self._tandas.pop(0) if self._tandas else ()


class TecladoTerminal(FuenteDeTeclas):
    """El teclado de verdad, sin esperar al Intro y sin bloquear.

    Es la unica clase del juego que sabe que existe un terminal. Usa solo la
    biblioteca estandar y solo funciona en sistemas tipo Unix; si no la hay,
    el juego lo dice y sigue con el automata en lugar de reventar.
    """

    def __init__(self, flujo=None):
        self._flujo = flujo or sys.stdin
        self._anterior = None
        self._termios = None
        self._select = None

    @staticmethod
    def disponible(flujo=None) -> bool:
        flujo = flujo or sys.stdin
        try:
            import termios  # noqa: F401
            import tty      # noqa: F401
        except ImportError:
            return False
        return hasattr(flujo, "fileno") and flujo.isatty()

    def __enter__(self):
        import select
        import termios
        import tty
        self._termios = termios
        self._select = select
        descriptor = self._flujo.fileno()
        self._anterior = termios.tcgetattr(descriptor)
        tty.setcbreak(descriptor)
        return self

    def __exit__(self, *_):
        if self._anterior is not None:
            self._termios.tcsetattr(self._flujo.fileno(),
                                    self._termios.TCSADRAIN, self._anterior)
            self._anterior = None
        return False

    def teclas(self) -> Tuple[str, ...]:
        """Todo lo que se haya pulsado desde la ultima vez. Sin esperar.

        Se leen TODAS y no solo una: en un turno rapido caben dos pulsaciones,
        y descartarlas hace que el juego se sienta sordo.

        Se lee con `os.read` sobre el descriptor y NO con `read()` del flujo.
        La primera version usaba `read(1)`, y de «a», «d» y espacio pulsados
        seguidos solo llegaba la «a»: `select` mira el buzon del sistema
        operativo, y `read(1)` se habia traido las tres al buzon de Python.
        Para `select` ya no habia nada que leer. Esta contado en el capitulo
        28: es el defecto que ninguna prueba con un teclado de mentira podia
        encontrar, porque el teclado de mentira no tiene dos buzones.
        """
        descriptor = self._flujo.fileno()
        crudo = []
        while self._select.select([descriptor], [], [], 0)[0]:
            datos = os.read(descriptor, 64)
            if not datos:
                break
            crudo.append(datos.decode("utf-8", "ignore"))
        return self._agrupar("".join(crudo))

    @staticmethod
    def _agrupar(texto: str) -> Tuple[str, ...]:
        """Junta las secuencias de flecha en una sola tecla.

        Agrupar es de quien lee, no de quien traduce: el adaptador recibe
        teclas, y una flecha ES una tecla aunque viaje en tres caracteres.
        """
        teclas, i = [], 0
        while i < len(texto):
            if texto[i] == "\x1b" and i + 2 < len(texto) and texto[i + 1] == "[":
                teclas.append(texto[i:i + 3])
                i += 3
            else:
                teclas.append(texto[i])
                i += 1
        return tuple(teclas)
