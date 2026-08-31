# -*- coding: utf-8 -*-
"""Strategy: como dispara la invasion.

Capitulo 21. El dolor que resuelve: sin esto, cambiar la forma de disparar
obliga a tocar el bucle de la partida, y las tres formas conviven en un
condicional que crece con cada idea nueva.

Es el principio abierto/cerrado (capitulo 14) hecho codigo: una cuarta forma de
disparar es una clase nueva, y ninguna de las tres anteriores se abre.
"""

from abc import ABC, abstractmethod
from typing import List, Optional

from ..dominio.invasor import Invasor


class EstrategiaDisparo(ABC):
    """Elige que invasor dispara este turno, o ninguno."""

    __slots__ = ()
    nombre = "?"

    @abstractmethod
    def elegir(self, tiradores: List[Invasor], canon_x: int, azar) -> Optional[Invasor]:
        ...


class AlAzar(EstrategiaDisparo):
    """La del arcade: uno cualquiera de los de abajo."""

    __slots__ = ()
    nombre = "azar"

    def elegir(self, tiradores, canon_x, azar):
        if not tiradores:
            return None
        return tiradores[azar.randrange(len(tiradores))]


class ALaColumna(EstrategiaDisparo):
    """Cruel: el mas cercano a la columna del canon."""

    __slots__ = ()
    nombre = "columna"

    def elegir(self, tiradores, canon_x, azar):
        if not tiradores:
            return None
        return min(tiradores, key=lambda i: abs(i.caja().x - canon_x))


class EnRafaga(EstrategiaDisparo):
    """Concentra varios turnos seguidos en la misma columna."""

    __slots__ = ("_restantes", "_elegido", "_largo")
    nombre = "rafaga"

    def __init__(self, largo: int = 3):
        self._largo = largo
        self._restantes = 0
        self._elegido = None

    def elegir(self, tiradores, canon_x, azar):
        if not tiradores:
            return None
        if self._restantes <= 0 or self._elegido not in tiradores:
            self._elegido = tiradores[azar.randrange(len(tiradores))]
            self._restantes = self._largo
        self._restantes -= 1
        return self._elegido


ESTRATEGIAS = {e.nombre: e for e in (AlAzar(), ALaColumna(), EnRafaga())}
