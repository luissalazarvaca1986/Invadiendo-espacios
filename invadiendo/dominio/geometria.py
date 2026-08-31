# -*- coding: utf-8 -*-
"""Lo unico que el juego necesita saber de geometria: cajas que se cortan.

Capitulo 6 del libro. Una colision no es «la bala toca al invasor»: es que dos
rectangulos se solapan en los dos ejes a la vez. Dicho asi, se comprueba con
cuatro desigualdades y no hace falta nada mas.
"""

from typing import NamedTuple


class Caja(NamedTuple):
    """Rectangulo alineado con los ejes, en celdas del tablero.

    Es un objeto de valor: dos cajas con los mismos numeros son la misma caja,
    y ninguna se modifica nunca. De ahi que sea una tupla con nombre y no una
    clase con atributos mutables.
    """

    x: int
    y: int
    ancho: int = 1
    alto: int = 1

    @property
    def derecha(self) -> int:
        return self.x + self.ancho - 1

    @property
    def abajo(self) -> int:
        return self.y + self.alto - 1

    def corta(self, otra: "Caja") -> bool:
        """¿Se solapan? Cuatro desigualdades, ni una comprobacion mas."""
        return (self.x <= otra.derecha and otra.x <= self.derecha
                and self.y <= otra.abajo and otra.y <= self.abajo)

    def desplazada(self, dx: int = 0, dy: int = 0) -> "Caja":
        """Otra caja, no esta movida: los objetos de valor no cambian."""
        return Caja(self.x + dx, self.y + dy, self.ancho, self.alto)

    def dentro_de(self, limite: "Caja") -> bool:
        return (self.x >= limite.x and self.derecha <= limite.derecha
                and self.y >= limite.y and self.abajo <= limite.abajo)
