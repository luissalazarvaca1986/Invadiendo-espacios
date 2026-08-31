# -*- coding: utf-8 -*-
"""Observer: enterarse sin preguntar.

Capitulo 22. El dolor que resuelve: sin esto, el invasor tendria que conocer al
marcador para sumarle puntos, y al reproductor de sonido para que suene, y a la
vista para que parpadee. Quien muere no tiene por que saber quien le llora.
"""

from enum import Enum, auto
from typing import Callable, Dict, List


class Suceso(Enum):
    INVASOR_ABATIDO = auto()
    OVNI_ABATIDO = auto()
    BUNKER_DANADO = auto()
    CANON_ALCANZADO = auto()
    OLEADA_DESPEJADA = auto()
    RECOMPENSA_SOLTADA = auto()
    RECOMPENSA_RECOGIDA = auto()
    PARTIDA_TERMINADA = auto()


class Sucesos:
    """Publicador. No sabe quien escucha, y ese es todo el punto."""

    __slots__ = ("_oyentes",)

    def __init__(self):
        self._oyentes: Dict[Suceso, List[Callable]] = {}

    def suscribir(self, suceso: Suceso, oyente: Callable) -> None:
        self._oyentes.setdefault(suceso, []).append(oyente)

    def publicar(self, suceso: Suceso, **datos) -> None:
        for oyente in self._oyentes.get(suceso, ()):
            oyente(**datos)

    def oyentes_de(self, suceso: Suceso) -> int:
        return len(self._oyentes.get(suceso, ()))
