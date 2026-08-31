# -*- coding: utf-8 -*-
"""El control: traduce ordenes en llamadas al modelo, y hace girar el reloj.

Capitulo 27. No dibuja ---eso es de la vista--- y no decide reglas ---eso es
del modelo---. Solo coordina, y por eso cabe en una pantalla.

Y desde el capitulo 28 marca el ritmo. Un automata quiere ir lo mas rapido
que pueda; una persona necesita que un turno dure lo que dura un parpadeo. Los
dos juegan al mismo juego, con el mismo bucle: lo que cambia es el `ritmo` que
se le pone, y por omision no espera nada. Medir sigue costando lo que costaba.
"""

from ..patrones.entrada import Orden
from ..patrones.reloj import SinEspera

TURNOS_MAXIMOS = 4000


class Control:
    def __init__(self, partida, jugador, vista, turnos_maximos=TURNOS_MAXIMOS,
                 ritmo=None):
        self._partida = partida
        self._jugador = jugador
        self._vista = vista
        self._ritmo = ritmo or SinEspera()
        # El limite es de la partida: el control solo se lo comunica si ella no
        # traia uno. Ver el comentario en Partida.avanzar().
        if partida.turnos_maximos is None:
            partida.turnos_maximos = turnos_maximos

    def ejecutar(self):
        p = self._partida
        while p.en_juego:
            for orden in self._jugador.decidir(p):
                self._aplicar(orden)
            if not p.en_juego:      # se ha pedido salir
                break
            p.avanzar()
            self._vista.dibujar(p)
            self._ritmo.esperar()
        self._vista.cerrar()
        return p

    def _aplicar(self, orden: Orden) -> None:
        if orden is Orden.IZQUIERDA:
            self._partida.mover_canon(-1)
        elif orden is Orden.DERECHA:
            self._partida.mover_canon(1)
        elif orden is Orden.DISPARAR:
            self._partida.disparar()
        elif orden is Orden.SALIR:
            # Irse es un desenlace de la partida, no un `break` escondido en
            # el bucle: asi lo ven igual las pruebas y el marcador.
            self._partida.abandonar()
