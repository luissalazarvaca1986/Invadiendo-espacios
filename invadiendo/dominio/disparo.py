# -*- coding: utf-8 -*-
"""Lo que vuela: la bala del canon y la bomba del invasor.

Las dos hacen lo mismo con signo distinto, y ese es justo el motivo de que
compartan clase base en lugar de heredar una de otra (capitulo 9).

Y aqui esta una decision que el capitulo 29 discute: **quien decide si un
proyectil sobrevive al impacto es el proyectil**, no quien resuelve el choque.
La partida ve a los dos y decide QUIEN recibe el golpe (capitulo 6); que pasa
despues con el proyectil solo lo sabe el proyectil, porque solo el sabe si
atraviesa.
"""

from .entidad import Entidad
from .geometria import Caja
from .tipos import Bando


class Proyectil(Entidad):
    __slots__ = ("_dy", "_bando")

    def __init__(self, caja: Caja, dy: int, bando: Bando):
        super().__init__(caja)
        self._dy = dy
        self._bando = bando

    @property
    def bando(self) -> Bando:
        return self._bando

    def impactar(self) -> None:
        """Ha dado en algo. Por omision, ahi se acaba el viaje."""
        self.morir()

    def avanzar(self, mundo) -> None:
        self._caja = self._caja.desplazada(dy=self._dy)
        if not self._caja.dentro_de(mundo.limites):
            self.morir()


class Bala(Proyectil):
    """Sube. La dispara el canon."""

    __slots__ = ("_velocidad",)

    def __init__(self, x: int, y: int, velocidad: int = 3):
        super().__init__(Caja(x, y), -1, Bando.JUGADOR)
        self._velocidad = velocidad

    @property
    def velocidad(self) -> int:
        return self._velocidad

    def avanzar(self, mundo) -> None:
        for _ in range(self._velocidad):
            if not self.vivo:
                return
            self._caja = self._caja.desplazada(dy=-1)
            if not self._caja.dentro_de(mundo.limites):
                self.morir()
                return
            mundo.resolver_impactos(self)

    def simbolo(self) -> str:
        return "|"


class BalaPerforante(Bala):
    """No se para en el primero: atraviesa unos cuantos y luego se agota.

    La recompensa `Perforacion` del capitulo 29 la pone en el aire. Es la
    prueba mas clara de que `impactar()` tenia que ser del proyectil: esta
    clase no anade un solo `if` en ninguna otra parte del juego.
    """

    __slots__ = ("_atraviesa",)

    def __init__(self, x: int, y: int, velocidad: int = 3, atraviesa: int = 3):
        super().__init__(x, y, velocidad)
        self._atraviesa = atraviesa

    @property
    def atraviesa(self) -> int:
        return self._atraviesa

    def impactar(self) -> None:
        # POSCONDICION del capitulo 15: esto tiene que terminar muriendo.
        # Una bala que atraviese siempre no despeja la oleada, la vacia.
        self._atraviesa -= 1
        if self._atraviesa <= 0:
            self.morir()

    def simbolo(self) -> str:
        return "I"


class Bomba(Proyectil):
    """Baja. La sueltan los invasores."""

    __slots__ = ()

    def __init__(self, x: int, y: int):
        super().__init__(Caja(x, y), 1, Bando.INVASION)

    def avanzar(self, mundo) -> None:
        super().avanzar(mundo)
        if self.vivo:
            mundo.resolver_impactos(self)

    def simbolo(self) -> str:
        return "!"
