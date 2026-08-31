# -*- coding: utf-8 -*-
"""El arma del canon, y las mejoras que se le apilan encima.

Capitulos 11 y 28. El capitulo 11 dejo escrito que un canon con disparo doble
no es una subclase de canon: es un canon con OTRA ARMA puesta. Esto es esa
frase llevada hasta el final.

UNA MEJORA ES UN ARMA QUE ENVUELVE A OTRA. No sustituye al arma: la recubre.
Por eso se apilan en cualquier orden y por eso cada una cambia UNA sola cosa:

  * `TiroDoble`     cambia DONDE salen las balas   -> `bocas`
  * `TiroRapido`    cambia CUANTAS y a que ritmo   -> los dos numeros
  * `Perforacion`   cambia QUE bala sale           -> `fabricar_bala`

Los dos ganchos son publicos a proposito. La primera version los escribio con
guion bajo ---`_posiciones`, `_bala`--- y el medidor de acoplamiento lo
senalo: un decorador que llama a `self.interior._posiciones()` esta metiendo
la mano por debajo de otro objeto. Son la COSTURA por la que se extiende un
arma; esconderla era mentira, y ademas no funcionaba.

Las tres delegan lo que no cambian, y por eso `TiroDoble(Perforacion(Arma()))`
y `Perforacion(TiroDoble(Arma()))` disparan lo mismo: dos balas perforantes.
Que el orden no importe no es casualidad, es la consecuencia de que ninguna
mejora sepa nada de las otras.

El nombre del patron es Decorador, y no tiene capitulo propio porque es lo
mismo que este libro lleva 27 capitulos haciendo: componer en lugar de heredar.
"""

from typing import List, Tuple

from .disparo import Bala, BalaPerforante


class Arma:
    """Cuantas balas caben en el aire, a que velocidad suben y cuales son."""

    __slots__ = ("_balas_maximas", "_velocidad")

    nombre = "basica"
    simbolo = "+"

    def __init__(self, balas_maximas: int = 1, velocidad: int = 3):
        if balas_maximas <= 0:
            raise ValueError("un arma que no deja disparar no es un arma")
        self._balas_maximas = balas_maximas
        self._velocidad = velocidad

    @property
    def balas_maximas(self) -> int:
        return self._balas_maximas

    @property
    def velocidad(self) -> int:
        return self._velocidad

    def disparar(self, x: int, y: int) -> List[Bala]:
        """Las balas de un disparo. Casi siempre una; a veces mas."""
        return [self.fabricar_bala(px, py, self.velocidad)
                for px, py in self.bocas(x, y)]

    def mejoras(self) -> Tuple[str, ...]:
        """Los nombres de lo que lleva puesto. La vista los enseña."""
        return ()

    # --- los tres puntos que una mejora puede cambiar --------------------
    def bocas(self, x: int, y: int) -> Tuple[Tuple[int, int], ...]:
        """De donde sale cada bala de un disparo."""
        return ((x, y),)

    def fabricar_bala(self, x: int, y: int, velocidad: int) -> Bala:
        """Que clase de bala sale."""
        return Bala(x, y, velocidad)


class Mejora(Arma):
    """Un arma que envuelve a otra. Por omision no cambia nada.

    Hereda de `Arma` ---y este libro desconfia de la herencia--- porque cumple
    lo que el capitulo 9 exige para heredar: redefine comportamiento, y un
    arma mejorada se puede usar en todos los sitios donde se usa un arma. Es
    sustituible de verdad, no parecida.
    """

    __slots__ = ("interior",)

    nombre = "mejora"
    simbolo = "?"

    def __init__(self, interior: Arma):
        super().__init__(interior.balas_maximas, interior.velocidad)
        self.interior = interior

    def mejoras(self) -> Tuple[str, ...]:
        return self.interior.mejoras() + (self.nombre,)

    # Delegar hacia dentro es lo que hace que el orden no importe: la capa
    # que sabe hacer algo lo hace, y las demas se apartan.
    def bocas(self, x, y):
        return self.interior.bocas(x, y)

    def fabricar_bala(self, x, y, velocidad):
        return self.interior.fabricar_bala(x, y, velocidad)


class TiroDoble(Mejora):
    """Dos balas en paralelo por cada una que hubiera."""

    __slots__ = ()
    nombre = "doble"
    simbolo = "D"

    def __init__(self, interior: Arma):
        super().__init__(interior)
        self._balas_maximas = interior.balas_maximas * 2

    def bocas(self, x, y):
        return tuple((px + d, py)
                     for px, py in self.interior.bocas(x, y)
                     for d in (-1, 1))


class TiroRapido(Mejora):
    """Mas balas en el aire y suben mas deprisa."""

    __slots__ = ()
    nombre = "rapido"
    simbolo = "R"

    def __init__(self, interior: Arma):
        super().__init__(interior)
        self._balas_maximas = interior.balas_maximas + 2
        self._velocidad = interior.velocidad + 1


class Perforacion(Mejora):
    """La bala no se para en el primero: atraviesa varios."""

    __slots__ = ("atraviesa",)
    nombre = "perforante"
    simbolo = "P"

    def __init__(self, interior: Arma, atraviesa: int = 3):
        super().__init__(interior)
        if atraviesa < 2:
            raise ValueError("perforar menos de dos es no perforar")
        self.atraviesa = atraviesa

    def fabricar_bala(self, x, y, velocidad):
        return BalaPerforante(x, y, velocidad, self.atraviesa)


# Las tres que puede soltar un invasor. En una tupla y no sueltas: la fabrica
# reparte de aqui, y anadir una cuarta es anadir una linea (capitulo 14).
MEJORAS = (TiroDoble, TiroRapido, Perforacion)
