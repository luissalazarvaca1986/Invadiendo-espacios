# -*- coding: utf-8 -*-
"""Bunker: un obstaculo que aguanta impactos de los dos bandos.

Y el tercer portador de habilidades (capitulo 26): un bunker con regeneracion
se repara solo, sin que exista ninguna clase `BunkerQueSeRepara`.
"""

from .entidad import Entidad
from .geometria import Caja
from .habilidad import SIN_HABILIDAD, Habilidad


class Bunker(Entidad):
    __slots__ = ("_resistencia", "_maxima", "_habilidad")

    def __init__(self, caja: Caja, resistencia: int = 3,
                 habilidad: Habilidad = SIN_HABILIDAD):
        super().__init__(caja)
        self._resistencia = resistencia
        self._maxima = resistencia
        self._habilidad = habilidad

    @property
    def resistencia(self) -> int:
        return self._resistencia

    def recibir_impacto(self) -> bool:
        if self._habilidad.absorbe_impacto(self):
            return False
        self._resistencia -= 1
        if self._resistencia <= 0:
            self.morir()
            return True
        return False

    def reparar(self) -> None:
        if self.vivo and self._resistencia < self._maxima:
            self._resistencia += 1

    def avanzar(self, mundo) -> None:
        self._habilidad.al_avanzar(self, mundo)

    def simbolo(self) -> str:
        return "=+-"[self._maxima - self._resistencia] if self.vivo else " "
