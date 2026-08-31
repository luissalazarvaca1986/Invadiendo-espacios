# -*- coding: utf-8 -*-
"""El OVNI. Cruza por arriba y vale mas que nadie.

Y sirve para el aviso del capitulo 9: **el OVNI no es un invasor**, aunque se
le parezca. No esta en la formacion, no baja, no dispara y no cuenta para
despejar la oleada. Hacerlo subclase de `Invasor` seria heredar por parecido.
"""

from typing import Optional, Type

from .entidad import Entidad
from .geometria import Caja


class Ovni(Entidad):
    __slots__ = ("_sentido", "_puntos", "_carga")

    def __init__(self, caja: Caja, sentido: int, puntos: int = 100,
                 carga: Optional[Type] = None):
        super().__init__(caja)
        self._sentido = sentido
        self._puntos = puntos
        self._carga = carga

    @property
    def puntos(self) -> int:
        return self._puntos

    @property
    def carga(self) -> Optional[Type]:
        """El OVNI vale mas que nadie y ademas suele traer algo puesto."""
        return self._carga

    def avanzar(self, mundo) -> None:
        self._caja = self._caja.desplazada(dx=self._sentido)
        if not self._caja.dentro_de(mundo.limites):
            self.morir()

    def recibir_impacto(self) -> bool:
        self.morir()
        return True

    def simbolo(self) -> str:
        return "@"
