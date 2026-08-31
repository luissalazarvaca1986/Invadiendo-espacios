# -*- coding: utf-8 -*-
"""La vista. Dibuja y no decide nada.

Capitulo 27. Aqui esta todo lo que sabe de pantallas, y la partida no sabe
nada de esto. La prueba de que la separacion es real: `VistaMuda` existe, se
usa en las mediciones, y el juego no nota la diferencia.
"""


class VistaMuda:
    """No dibuja. Para medir y para probar."""

    def dibujar(self, partida) -> None:
        pass

    def cerrar(self) -> None:
        pass


class VistaConsola:
    """Dibuja en el terminal. Solo biblioteca estandar."""

    def __init__(self, limpiar: bool = True):
        self._limpiar = limpiar

    def dibujar(self, partida) -> None:
        ancho = partida.limites.ancho
        alto = partida.limites.alto
        lienzo = [[" "] * ancho for _ in range(alto)]

        # La vista no pregunta «¿eres un invasor?»: pide su caja y su simbolo.
        # Es polimorfismo (capitulo 10) haciendo el trabajo.
        for e in partida.entidades():
            caja = e.caja()
            simbolo = e.simbolo()
            for dx in range(caja.ancho):
                x, y = caja.x + dx, caja.y
                if 0 <= x < ancho and 0 <= y < alto:
                    lienzo[y][x] = simbolo

        if self._limpiar:
            print("\x1b[H\x1b[2J", end="")
        print("+" + "-" * ancho + "+")
        for fila in lienzo:
            print("|" + "".join(fila) + "|")
        print("+" + "-" * ancho + "+")
        print(f" puntos {partida.puntuacion}   vidas {partida.canon.vidas}"
              f"   oleada {partida.oleada}   turno {partida.turno}"
              f"   quedan {partida.formacion.vivos}")
        # Lo que llevas puesto. La vista lo PREGUNTA; no lleva la cuenta ni
        # sabe cuantas mejoras existen (capitulo 27).
        puestas = partida.canon.mejoras()
        print(" arma: " + (" + ".join(puestas) if puestas else "basica"))

    def cerrar(self) -> None:
        pass
