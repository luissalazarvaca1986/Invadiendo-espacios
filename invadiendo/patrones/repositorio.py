# -*- coding: utf-8 -*-
"""Repository: guardar y recuperar sin saber donde.

Capitulo 24. El dolor que resuelve: sin esto, la partida sabe que los
marcadores viven en un archivo JSON, y cambiar a una base de datos o a la nube
obliga a tocar el juego. La partida solo quiere decir «guardame esto».
"""

import json
import os
from abc import ABC, abstractmethod
from typing import Dict, List

MEJORES = 10


class RepositorioMarcadores(ABC):
    """El contrato. Dos verbos, y ni una palabra sobre donde se guarda."""

    @abstractmethod
    def mejores(self) -> List[Dict]: ...

    @abstractmethod
    def anotar(self, puntos: int, oleada: int) -> List[Dict]: ...


class EnMemoria(RepositorioMarcadores):
    """El de las pruebas. No toca el disco, asi que no ensucia nada."""

    def __init__(self, tope: int = MEJORES):
        self._tabla: List[Dict] = []
        self._tope = tope

    def mejores(self):
        return list(self._tabla)

    def anotar(self, puntos, oleada):
        self._tabla.append({"puntos": puntos, "oleada": oleada})
        self._tabla.sort(key=lambda m: m["puntos"], reverse=True)
        del self._tabla[self._tope:]
        return self.mejores()


class EnArchivo(RepositorioMarcadores):
    """El de verdad. Un JSON al lado del juego."""

    def __init__(self, ruta: str = "marcadores.json", tope: int = MEJORES):
        self._ruta = ruta
        self._tope = tope

    def mejores(self):
        if not os.path.exists(self._ruta):
            return []
        try:
            with open(self._ruta, encoding="utf-8") as f:
                return json.load(f)
        except (OSError, ValueError):
            return []

    def anotar(self, puntos, oleada):
        tabla = self.mejores()
        tabla.append({"puntos": puntos, "oleada": oleada})
        tabla.sort(key=lambda m: m["puntos"], reverse=True)
        tabla = tabla[:self._tope]
        with open(self._ruta, "w", encoding="utf-8") as f:
            json.dump(tabla, f, ensure_ascii=False, indent=1)
        return tabla
