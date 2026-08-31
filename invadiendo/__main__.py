# -*- coding: utf-8 -*-
"""Punto de entrada. Aqui se monta el juego: es el unico sitio que conoce
todas las piezas a la vez, y por eso es el unico sitio que las elige.

    python3 -m invadiendo --humano            # juegas tu
    python3 -m invadiendo --semilla 7 --ver   # juega el automata y se ve
    python3 -m invadiendo --semillas 500      # 500 partidas y un resumen

Capitulo 26. Esta funcion es la raiz de composicion: la unica que sabe que
existen a la vez un teclado, una fabrica, una estrategia y una vista. Que
jueges tu o juegue el automata se decide AQUI, en una linea, y ninguna otra
parte del juego se entera.
"""

import argparse
import random
import sys

from .control.bucle import Control
from .control.jugador import Automata, Humano
from .dominio.arma import Arma
from .dominio.partida import Partida
from .estrategias.disparo import ESTRATEGIAS
from .patrones.entrada import FuenteDeTeclas, TecladoTerminal
from .patrones.eventos import Suceso, Sucesos
from .patrones.fabrica import FabricaDeOleadas
from .patrones.reloj import RitmoReal, SinEspera
from .patrones.repositorio import EnArchivo, EnMemoria
from .vista.consola import VistaConsola, VistaMuda

RITMO_JUGABLE = 0.06     # segundos por turno cuando juega una persona


def montar(semilla, estrategia="azar", balas=1, ver=False, repositorio=None,
           fuente=None, ritmo=None):
    """Arma el juego entero. `fuente` distinto de None significa que juega
    una persona: es la unica diferencia entre las dos formas de jugar."""
    sucesos = Sucesos()
    partida = Partida(semilla=semilla,
                      fabrica=FabricaDeOleadas(),
                      estrategia=ESTRATEGIAS[estrategia],
                      sucesos=sucesos,
                      arma=Arma(balas_maximas=balas))
    if repositorio is not None:
        sucesos.suscribir(
            Suceso.PARTIDA_TERMINADA,
            lambda puntuacion, oleada, desenlace: repositorio.anotar(
                puntuacion, oleada))
    jugador = (Humano(fuente) if fuente is not None
               else Automata(random.Random(semilla + 1)))
    vista = VistaConsola() if ver else VistaMuda()
    return Control(partida, jugador, vista, ritmo=ritmo or SinEspera())


AYUDA = """
  INVADIENDO ESPACIOS

  Mover:     a / d      (tambien h / l)
  Disparar:  espacio    (tambien j)
  Salir:     q

  Recoge lo que sueltan las naves al caer:
    D  tiro doble       dos balas por disparo
    R  tiro rapido      mas balas en el aire y mas veloces
    P  perforante       la bala atraviesa varias naves

  Se apilan. Puedes llevar las tres a la vez.
"""


def jugar_humano(a, repositorio):
    if not TecladoTerminal.disponible():
        print("No hay un terminal donde leer teclas sin bloquear.\n"
              "Ejecutalo en una consola de verdad, o juega con --ver para"
              " ver jugar al automata.")
        return 1
    print(AYUDA)
    input("  Intro para empezar. ")
    with TecladoTerminal() as teclado:
        fin = montar(a.semilla, a.estrategia, a.balas, True, repositorio,
                     fuente=teclado, ritmo=RitmoReal(a.ritmo)).ejecutar()
    print(f"\n  {fin.puntuacion} puntos · oleada {fin.oleada}"
          f" · {fin.turno} turnos"
          f" · {fin.desenlace.name.lower().replace('_', ' ')}")
    return 0


def main(argv=None):
    p = argparse.ArgumentParser(prog="invadiendo",
                                description="Space Invaders del libro «Invadiendo Espacios».")
    p.add_argument("--humano", action="store_true",
                   help="juegas tu, con el teclado")
    p.add_argument("--ritmo", type=float, default=RITMO_JUGABLE,
                   help="segundos por turno cuando juegas tu")
    p.add_argument("--semilla", type=int, default=0)
    p.add_argument("--semillas", type=int, default=0,
                   help="juega N partidas con semillas 0..N-1 y resume")
    p.add_argument("--estrategia", choices=sorted(ESTRATEGIAS), default="azar")
    p.add_argument("--balas", type=int, default=1)
    p.add_argument("--ver", action="store_true")
    p.add_argument("--marcadores", action="store_true",
                   help="guarda los diez mejores en marcadores.json")
    a = p.parse_args(argv)

    repositorio = EnArchivo() if a.marcadores else EnMemoria()

    if a.humano:
        return jugar_humano(a, repositorio)

    if a.semillas:
        total = mejor = 0
        despejan = 0
        oleada_maxima = 1
        for s in range(a.semillas):
            fin = montar(s, a.estrategia, a.balas, False, repositorio).ejecutar()
            total += fin.puntuacion
            mejor = max(mejor, fin.puntuacion)
            oleada_maxima = max(oleada_maxima, fin.oleada)
            despejan += fin.oleada > 1
        print(f"{a.semillas} partidas · media {total / a.semillas:.1f} pts"
              f" · mejor {mejor} · despejan oleada {despejan / a.semillas * 100:.1f} %"
              f" · oleada máxima {oleada_maxima}")
        return 0

    ritmo = RitmoReal(a.ritmo) if (a.ver and a.ritmo > 0) else SinEspera()
    fin = montar(a.semilla, a.estrategia, a.balas, a.ver, repositorio,
                 ritmo=ritmo).ejecutar()
    print(f"semilla {a.semilla}: {fin.puntuacion} puntos, oleada {fin.oleada},"
          f" {fin.turno} turnos ({fin.desenlace.name.lower().replace('_', ' ')})")
    if a.marcadores:
        print("Mejores marcadores:")
        for n, m in enumerate(repositorio.mejores(), 1):
            print(f"  {n:>2}. {m['puntos']:>6}  oleada {m['oleada']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
