# -*- coding: utf-8 -*-
"""El canon: tiene un arma y unas vidas. No las hereda: las tiene.

Capitulo 11. Un canon con disparo doble no es una subclase de canon: es un
canon con otra arma puesta. Y desde el capitulo 29, el canon puede CAMBIAR de
arma a mitad de partida sin ser otro canon: recoge una recompensa y se pone la
mejora encima de lo que ya llevaba.

Fijate en lo que NO hay aqui: ni un `if` por tipo de mejora, ni un atributo
`tiene_disparo_doble`. El canon no sabe cuantas mejoras existen; sabe ponerse
la que le den.
"""

from typing import List, Optional, Tuple, Type

from .arma import Arma, Mejora
from .disparo import Bala
from .entidad import Entidad
from .geometria import Caja
from .habilidad import SIN_HABILIDAD, Habilidad


class Canon(Entidad):
    __slots__ = ("_vidas", "_arma", "_habilidad")

    def __init__(self, caja: Caja, vidas: int = 3,
                 arma: Optional[Arma] = None,
                 habilidad: Habilidad = SIN_HABILIDAD):
        if vidas <= 0:
            raise ValueError("un canon nace con al menos una vida")
        super().__init__(caja)
        self._vidas = vidas
        self._arma = arma or Arma()
        self._habilidad = habilidad

    @property
    def vidas(self) -> int:
        return self._vidas

    @property
    def arma(self) -> Arma:
        return self._arma

    @property
    def x(self) -> int:
        return self._caja.x

    def mejoras(self) -> Tuple[str, ...]:
        """Lo que lleva puesto, para que la vista pueda enseñarlo."""
        return self._arma.mejoras()

    def mejorar(self, mejora: Type[Mejora]) -> bool:
        """Se pone una mejora encima de lo que ya tuviera. Devuelve si sirvio.

        LA MISMA MEJORA NO SE APILA DOS VECES, y esto no es una regla de
        diseno: es una cifra. Cada `TiroDoble` DUPLICA las balas por disparo,
        asi que apilar diez sale a mil veinticuatro balas por tecla. La
        primera version no lo impedia y la partida se quedo dos minutos
        calculando; esta contado en el capitulo 29, porque el defecto no lo
        encontro una lectura, lo encontro ejecutarlo.

        Que se apilen mejoras DISTINTAS y que el orden no importe sigue
        siendo cosa del arma (`arma.py`), no del canon.
        """
        if mejora.nombre in self._arma.mejoras():
            return False
        self._arma = mejora(self._arma)
        return True

    def mover(self, dx: int, mundo) -> None:
        destino = self._caja.desplazada(dx=dx)
        if destino.dentro_de(mundo.limites):
            self._caja = destino

    def disparar(self, mundo) -> List[Bala]:
        """Las balas de este disparo, o ninguna si la rafaga entera no cabe.

        LA RAFAGA ENTRA O NO ENTRA. La primera version preguntaba «¿queda
        hueco?» y luego soltaba las balas que fueran: con el tiro doble eso
        metia dos donde cabia una, y el juego llego a tener siete balas en el
        aire con un arma de seis. No lo vio ninguna lectura; lo vio la prueba
        de propiedades que vigila ese invariante en treinta partidas
        (capitulo 31), y esta contado en el capitulo 29.
        """
        balas = [b for b in self._arma.disparar(self._caja.x, self._caja.y - 1)
                 if b.caja().dentro_de(mundo.limites)]
        if mundo.balas_en_vuelo() + len(balas) > self._arma.balas_maximas:
            return []
        return balas

    def recibir_impacto(self) -> bool:
        if self._habilidad.absorbe_impacto(self):
            return False
        self._vidas -= 1
        if self._vidas <= 0:
            self.morir()
            return True
        return False

    def avanzar(self, mundo) -> None:
        self._habilidad.al_avanzar(self, mundo)

    def simbolo(self) -> str:
        return "A"
