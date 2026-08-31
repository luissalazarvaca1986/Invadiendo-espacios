# -*- coding: utf-8 -*-
"""Lo que el bucle necesita saber de cualquier cosa que exista en el tablero.

Capitulos 8 y 12. `Entidad` es la abstraccion: el bucle actualiza entidades y
no sabe si son invasores, balas o el OVNI. `Colisionable` es el contrato mas
pequeno que se puede pedir ---dame tu caja---, y esta separado a proposito: el
marcador escucha sucesos sin ser colisionable, y una entidad puede existir sin
chocar con nada.
"""

from abc import ABC, abstractmethod
from typing import Protocol, runtime_checkable

from .geometria import Caja


@runtime_checkable
class Colisionable(Protocol):
    """Contrato de una sola cosa: saber decir que sitio ocupas."""

    def caja(self) -> Caja: ...


class Entidad(ABC):
    """Algo que ocupa un sitio y avanza con el tiempo.

    Trae escrito lo comun ---vivir, morir, saber si sigue--- y deja abierto lo
    que cada cual hace distinto. Esa es la diferencia entre una clase abstracta
    y una interfaz, y el capitulo 12 la discute con estas dos delante.
    """

    __slots__ = ("_caja", "_vivo")

    def __init__(self, caja: Caja):
        self._caja = caja
        self._vivo = True

    def caja(self) -> Caja:
        return self._caja

    @property
    def vivo(self) -> bool:
        return self._vivo

    def morir(self) -> None:
        self._vivo = False

    @abstractmethod
    def avanzar(self, mundo) -> None:
        """Un paso de tiempo. Lo que eso significa lo decide cada entidad."""

    def simbolo(self) -> str:
        return "?"
