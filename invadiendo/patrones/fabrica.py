# -*- coding: utf-8 -*-
"""Factory: pedir «la oleada 7» sin saber como se compone.

Capitulo 20. El dolor que resuelve: montar cada oleada a mano dentro de la
partida, con sus tipos, sus posiciones y su descenso inicial.

Y es donde se otorgan las habilidades (capitulo 26) y, desde el capitulo 30,
donde vive **toda la progresion de dificultad**. Que la oleada 6 traiga
invasores que zigzaguean y la 4 artilleros que disparan por su cuenta se
decide aqui, en una tabla, y en ningun otro sitio del juego.

LA TABLA NO ESTABA AL PRINCIPIO, y merece la pena contar por que esta.

La primera version daba a la fabrica un parametro por habilidad
---`oleada_escudos`, `oleada_artilleros`, `oleada_zigzag`...---. Funcionaba. Y
al medir cuanto costaba anadir UNA habilidad mas salieron **siete sitios**,
seis de ellos aqui: el parametro en `__slots__`, en el constructor, en la
asignacion, la constante, la importacion y la regla. Es exactamente el defecto
del capitulo 14 ---abierto/cerrado--- cometido en el capitulo que presume de
resolverlo.

Con la progresion en una tabla, anadir una habilidad es **una linea aqui y una
clase alla**. La cifra esta en el capitulo 30, con las dos medidas.
"""

from typing import Callable, List, NamedTuple, Optional, Type

from ..dominio.arma import MEJORAS
from ..dominio.geometria import Caja
from ..dominio.habilidad import (SIN_HABILIDAD, Artillero, Combinada, Escudo,
                                 Habilidad, Regeneracion, Zigzag)
from ..dominio.invasor import Invasor
from ..dominio.formacion import Formacion
from ..dominio.tipos import TipoInvasor

COLUMNAS = 11
FILAS = 5
TIPO_POR_FILA = (TipoInvasor.CALAMAR, TipoInvasor.CANGREJO,
                 TipoInvasor.CANGREJO, TipoInvasor.PULPO, TipoInvasor.PULPO)

DESDE_ACORAZADOS = 3    # la fila de arriba aguanta dos impactos


class Sitio(NamedTuple):
    """Donde esta un invasor dentro de su formacion."""

    fila: int
    columna: int
    filas: int
    columnas: int

    @property
    def arriba(self) -> bool:
        return self.fila == 0

    @property
    def abajo(self) -> bool:
        return self.fila == self.filas - 1


class Regla(NamedTuple):
    """Desde que oleada, a quien, y que se le pone.

    Una linea de esta tabla es una dificultad nueva. Nada mas.
    """

    desde: int
    nombre: str
    donde: Callable[[Sitio], bool]
    poner: Callable[[int], Habilidad]


#  LA PROGRESION. El ORDEN es la prioridad: gana la primera regla que encaja,
#  y por eso se lee de arriba abajo como una tabla de dificultad y no como un
#  arbol de condiciones. Subir o bajar la dificultad es tocar los numeros de
#  la izquierda.
PROGRESION = (
    Regla(8, "escudo y regeneracion", lambda s: s.arriba,
          # Las dos cosas, y sin una clase nueva: una lista de dos.
          lambda n: Combinada(Escudo(1), Regeneracion(cada=90))),
    Regla(5, "escudo", lambda s: s.arriba,
          lambda n: Escudo(1)),
    Regla(4, "artillero", lambda s: s.abajo and s.columna % 4 == 0,
          # Cuanto mas avanzada la oleada, mas seguido dispara.
          lambda n: Artillero(cada=max(10, 30 - 2 * n))),
    Regla(6, "zigzag", lambda s: s.fila % 2 == 1 and s.columna % 3 == 0,
          lambda n: Zigzag(cada=max(4, 10 - n // 2), amplitud=2)),
)

#  La misma tabla recortada a lo que el juego traia antes de la Parte VII.
#  La usa comparar_versiones.py para medir el precio de lo nuevo sin
#  confundirlo con el precio del reparto.
PROGRESION_BASICA = tuple(r for r in PROGRESION if r.nombre == "escudo")

NUNCA = 10 ** 9         # una oleada que no llega: apaga lo que se le ponga


class FabricaDeOleadas:
    """Sabe componer una oleada. Es lo unico que sabe."""

    __slots__ = ("columnas", "filas", "descenso_maximo", "oleada_acorazados",
                 "progresion", "oleada_recompensas")

    def __init__(self, columnas: int = COLUMNAS, filas: int = FILAS,
                 descenso_maximo: int = 4,
                 oleada_acorazados: int = DESDE_ACORAZADOS,
                 progresion=PROGRESION,
                 oleada_recompensas: int = 1):
        self.columnas = columnas
        self.filas = filas
        self.descenso_maximo = descenso_maximo
        self.oleada_acorazados = oleada_acorazados
        self.progresion = progresion
        self.oleada_recompensas = oleada_recompensas

    # ------------------------------------------------------------------
    #  Lo que hace distinta a cada oleada
    # ------------------------------------------------------------------
    def _habilidad_de(self, numero: int, sitio: Sitio) -> Habilidad:
        """Una habilidad por invasor: la primera regla que encaja."""
        for regla in self.progresion:
            if numero >= regla.desde and regla.donde(sitio):
                return regla.poner(numero)
        return SIN_HABILIDAD

    def _carga_de(self, numero: int, sitio: Sitio) -> Optional[Type]:
        """Quien lleva recompensa. Dos por oleada, y siempre los mismos dos
        para la misma oleada: una partida tiene que poder repetirse igual
        (capitulo 31), y por eso aqui no entra el azar.
        """
        if numero < self.oleada_recompensas:
            return None
        portadores = ((numero * 2) % self.filas, (numero * 3 + 1) % self.filas)
        columnas = ((numero * 5) % self.columnas,
                    (numero * 7 + 2) % self.columnas)
        for n, (f, c) in enumerate(zip(portadores, columnas)):
            if sitio.fila == f and sitio.columna == c:
                return MEJORAS[(numero + n) % len(MEJORAS)]
        return None

    # ------------------------------------------------------------------
    def crear(self, numero: int) -> Formacion:
        descenso = min(numero - 1, self.descenso_maximo)
        invasores: List[Invasor] = []
        for fila in range(self.filas):
            tipo = TIPO_POR_FILA[fila % len(TIPO_POR_FILA)]
            if fila == 0 and numero >= self.oleada_acorazados:
                tipo = TipoInvasor.ACORAZADO
            for col in range(self.columnas):
                sitio = Sitio(fila, col, self.filas, self.columnas)
                invasores.append(Invasor(
                    tipo, fila, col,
                    Caja(2 + col * 3, 1 + fila * 2 + descenso),
                    self._habilidad_de(numero, sitio),
                    self._carga_de(numero, sitio)))
        return Formacion(invasores)
