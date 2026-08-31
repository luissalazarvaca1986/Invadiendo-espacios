# -*- coding: utf-8 -*-
"""Un invasor: lo que sabe, lo que sabe hacer y lo que no deja tocar.

Capitulos 3 a 7. Nadie le cambia la posicion desde fuera: se le pide que
avance. Nadie le pone «muerto»: se le dice que ha recibido un impacto y el
decide, porque puede llevar un escudo puesto.
"""

from typing import Optional, Type

from .entidad import Entidad
from .geometria import Caja
from .habilidad import SIN_HABILIDAD, Habilidad
from .tipos import TipoInvasor


class Invasor(Entidad):
    __slots__ = ("_tipo", "_fila", "_columna", "_resistencia", "_habilidad",
                 "_carga")

    def __init__(self, tipo: TipoInvasor, fila: int, columna: int,
                 caja: Caja, habilidad: Habilidad = SIN_HABILIDAD,
                 carga: Optional[Type] = None):
        if fila < 0 or columna < 0:
            raise ValueError("un invasor nace en un sitio de la formacion")
        super().__init__(caja)
        self._tipo = tipo
        self._fila = fila
        self._columna = columna
        self._resistencia = tipo.resistencia
        self._habilidad = habilidad
        # Lo que suelta al morir, si lleva algo. El invasor sabe QUE lleva;
        # soltarlo no es cosa suya, porque no ve el tablero (capitulo 29).
        self._carga = carga

    # --- lo que sabe ----------------------------------------------------
    @property
    def tipo(self) -> TipoInvasor:
        return self._tipo

    @property
    def columna(self) -> int:
        return self._columna

    @property
    def fila(self) -> int:
        return self._fila

    @property
    def puntos(self) -> int:
        return self._tipo.puntos

    @property
    def carga(self) -> Optional[Type]:
        """La mejora que transporta, o nada. Solo lo sabe el, y no la usa."""
        return self._carga

    # --- lo que sabe hacer ----------------------------------------------
    def avanzar(self, mundo) -> None:
        """El invasor no decide cuando moverse: lo decide su formacion."""
        self._habilidad.al_avanzar(self, mundo)

    def desplazar(self, dx: int = 0, dy: int = 0) -> None:
        self._caja = self._caja.desplazada(dx, dy)

    def recibir_impacto(self) -> bool:
        """Devuelve True si el impacto lo mata. El escudo puede comerselo."""
        if self._habilidad.absorbe_impacto(self):
            return False
        self._resistencia -= 1
        if self._resistencia <= 0:
            self.morir()
            return True
        return False

    def reparar(self) -> None:
        """Recupera aguante, sin pasar del que le corresponde por tipo.

        Lo llama la habilidad `Regeneracion`, que ya usaban los bunkeres. No
        hubo que escribir nada nuevo en la habilidad: le vale cualquier
        portador que sepa repararse, y eso es el capitulo 12 funcionando.
        """
        if self.vivo and self._resistencia < self._tipo.resistencia:
            self._resistencia += 1

    def posicion_de_disparo(self) -> tuple:
        c = self.caja()
        return c.x, c.abajo + 1

    def simbolo(self) -> str:
        return self._tipo.simbolo
