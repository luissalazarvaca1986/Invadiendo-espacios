# -*- coding: utf-8 -*-
"""La formacion: un objeto, no una lista.

Capitulo 11, y es el ejemplo que mejor justifica el libro entero. La regla del
borde ---«si ALGUNO toca el lado, TODOS bajan»--- no la puede conocer ningun
invasor, porque ninguno conoce a los demas. La sabe la formacion, y solo ella.
Lo mismo con la aceleracion: es una propiedad del conjunto.
"""

from typing import Iterator, List, Optional

from .invasor import Invasor


class Formacion:
    __slots__ = ("_invasores", "_sentido", "_cuenta", "_divisor_cadencia")

    def __init__(self, invasores: List[Invasor], divisor_cadencia: int = 6):
        if not invasores:
            raise ValueError("una formacion sin invasores no es una formacion")
        self._invasores = invasores
        self._sentido = 1
        self._cuenta = 0
        self._divisor_cadencia = divisor_cadencia

    # --- lo que sabe el conjunto y no sus miembros -----------------------
    @property
    def vivos(self) -> int:
        return sum(1 for i in self._invasores if i.vivo)

    @property
    def despejada(self) -> bool:
        return self.vivos == 0

    @property
    def cadencia(self) -> int:
        """Turnos entre paso y paso. Cuantos menos quedan, mas deprisa."""
        return 1 + self.vivos // self._divisor_cadencia

    @property
    def sentido(self) -> int:
        return self._sentido

    def fila_mas_baja(self) -> int:
        return max((i.caja().abajo for i in self._invasores if i.vivo),
                   default=-1)

    def vivos_iter(self) -> Iterator[Invasor]:
        return (i for i in self._invasores if i.vivo)

    def tiradores(self) -> List[Invasor]:
        """El de mas abajo de cada columna: los unicos que pueden disparar."""
        por_columna = {}
        for i in self.vivos_iter():
            actual = por_columna.get(i.columna)
            if actual is None or i.caja().abajo > actual.caja().abajo:
                por_columna[i.columna] = i
        return [por_columna[c] for c in sorted(por_columna)]

    # --- lo que sabe hacer ----------------------------------------------
    def avanzar(self, mundo) -> None:
        for i in self.vivos_iter():
            i.avanzar(mundo)
        self._cuenta += 1
        if self._cuenta < self.cadencia:
            return
        self._cuenta = 0
        if self._toca_el_borde(mundo):
            self._sentido = -self._sentido
            for i in self._invasores:
                i.desplazar(dy=1)
        else:
            for i in self._invasores:
                i.desplazar(dx=self._sentido)

    def _toca_el_borde(self, mundo) -> bool:
        for i in self.vivos_iter():
            siguiente = i.caja().desplazada(dx=self._sentido)
            if not siguiente.dentro_de(mundo.limites):
                return True
        return False

    def impactado(self, proyectil) -> Optional[Invasor]:
        caja = proyectil.caja()
        for i in self.vivos_iter():
            if i.caja().corta(caja):
                return i
        return None
