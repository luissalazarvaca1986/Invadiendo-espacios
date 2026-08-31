# -*- coding: utf-8 -*-
"""La recompensa que suelta una nave al morir, y que cae hasta el canon.

Capitulo 29. Es la pieza que convierte al jugador en algo que tambien se
disena: hasta aqui el canon era el mismo de la primera pantalla a la ultima.

QUIEN SABE QUE, que es la pregunta de todo el libro:

  * La nave sabe QUE lleva encima ---y solo eso: no sabe soltarlo-.
  * La partida ve a la nave morir y al canon pasar por debajo, asi que es
    quien crea la recompensa y quien decide que se ha recogido (capitulo 6).
  * La recompensa sabe CAER, y no sabe que hace la mejora que transporta.
  * El canon sabe PONERSE una mejora, y no sabe de donde vino.

Cuatro piezas y ninguna sabe de mas. Anadir una cuarta mejora no toca ninguna.
"""

from typing import Type

from .arma import Mejora
from .entidad import Entidad
from .geometria import Caja


class Recompensa(Entidad):
    """Cae despacio. Si el canon la alcanza, le deja una mejora puesta."""

    __slots__ = ("_mejora", "_cada", "_cuenta")

    def __init__(self, caja: Caja, mejora: Type[Mejora], cada: int = 3):
        if cada <= 0:
            raise ValueError("una recompensa que cae cada cero turnos no cae")
        super().__init__(caja)
        self._mejora = mejora
        self._cada = cada
        self._cuenta = 0

    @property
    def mejora(self) -> Type[Mejora]:
        return self._mejora

    @property
    def cada(self) -> int:
        """Cada cuantos turnos baja una fila. Quien quiera calcular si llega
        a tiempo lo necesita, y no tiene por que mirarme por dentro."""
        return self._cada

    def avanzar(self, mundo) -> None:
        """Baja una fila cada `cada` turnos: mas despacio que una bomba, para
        que se pueda llegar. Si sale del tablero, se pierde."""
        self._cuenta += 1
        if self._cuenta < self._cada:
            return
        self._cuenta = 0
        self._caja = self._caja.desplazada(dy=1)
        if not self._caja.dentro_de(mundo.limites):
            self.morir()

    def simbolo(self) -> str:
        return self._mejora.simbolo
