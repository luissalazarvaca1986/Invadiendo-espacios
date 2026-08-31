# -*- coding: utf-8 -*-
"""Quien decide que hace el canon.

Separado del bucle a proposito: el automata es lo que permite jugar 500
partidas identicas y medir (capitulo 31). Un jugador humano es otra
implementacion del mismo contrato, y el bucle no nota la diferencia.

Un turno admite VARIAS ordenes ---moverse y disparar a la vez---, igual que un
jugador de verdad mantiene una direccion y aprieta el boton. La primera version
devolvia una sola, y el canon disparaba la mitad de veces sin que nada avisara:
esta contado en el capitulo 31, porque es justo el tipo de defecto que un
programa que funciona esconde.
"""

from abc import ABC, abstractmethod
from typing import Tuple

from ..dominio.tipos import Bando
from ..patrones.entrada import AdaptadorTeclado, FuenteDeTeclas, Orden


class Jugador(ABC):
    @abstractmethod
    def decidir(self, partida) -> Tuple[Orden, ...]:
        """Ordenes de este turno, en el orden en que deben aplicarse."""


class Humano(Jugador):
    """Tu. Y en el programa, doce lineas.

    Capitulo 28. Que el jugador humano quepa aqui no es merito de estas doce
    lineas: es de que `Jugador` fuera un contrato desde el principio y de que
    leer teclas y traducirlas estuvieran separados (capitulo 23). El bucle no
    se toco, la partida tampoco, y la vista tampoco.

    No decide nada del juego: convierte lo que pulsas en ordenes y las
    entrega. Quien decide si el canon puede moverse ahi, o si cabe otra bala
    en el aire, sigue siendo el modelo.
    """

    def __init__(self, fuente: FuenteDeTeclas, adaptador=None):
        self._fuente = fuente
        self._adaptador = adaptador or AdaptadorTeclado()

    def decidir(self, partida):
        ordenes = (self._adaptador.traducir(t) for t in self._fuente.teclas())
        return tuple(o for o in ordenes if o is not Orden.NADA)


class Automata(Jugador):
    """Juega solo, y siempre igual con la misma semilla.

    Apunta donde ESTARA el invasor cuando llegue la bala, no donde esta: el
    bloque se desplaza durante el vuelo. Lo aprendi por las malas ---esta
    contado en el capitulo 2--- y aqui la velocidad de la bala se le pregunta
    al arma en lugar de escribirse por segunda vez.
    """

    ESQUIVE = 2

    def __init__(self, azar):
        self._azar = azar

    def decidir(self, partida):
        canon_x = partida.canon.x
        derecha = partida.limites.derecha

        esquive = self._esquivar(partida, canon_x, derecha)
        if esquive is not None:
            return esquive

        objetivo = self._recoger(partida, canon_x)
        if objetivo is None:
            objetivo = self._apuntar(partida)
        if objetivo is None:
            return ()

        if canon_x < objetivo:
            return (Orden.DERECHA,) + self._quiza_disparar(canon_x + 1, objetivo)
        if canon_x > objetivo:
            return (Orden.IZQUIERDA,) + self._quiza_disparar(canon_x - 1, objetivo)
        return self._quiza_disparar(canon_x, objetivo)

    @staticmethod
    def _quiza_disparar(x_tras_mover, objetivo):
        return (Orden.DISPARAR,) if x_tras_mover == objetivo else ()

    def _recoger(self, partida, canon_x):
        """Ir a por lo que cae, si da tiempo a llegar.

        Anadir esto fue este metodo y una linea en `decidir`. La cuenta es la
        del capitulo 2: cuantos turnos tarda en bajar frente a cuantos tardo
        yo en llegar. Si no da tiempo, no se pierde el turno intentandolo.
        """
        canon_y = partida.canon.caja().y
        mejor, coste_mejor = None, 10 ** 9
        for r in partida.recompensas:
            if not r.vivo:
                continue
            distancia = abs(r.caja().x - canon_x)
            turnos = (canon_y - r.caja().y) * r.cada
            if distancia > turnos:
                continue
            if distancia < coste_mejor:
                coste_mejor, mejor = distancia, r.caja().x
        return mejor

    def _esquivar(self, partida, canon_x, derecha):
        """Apartarse hacia el lado con la bomba mas lejos. Con azar puro el
        canon vuelve a meterse debajo en el turno siguiente."""
        canon_y = partida.canon.caja().y
        cercanas = [p.caja().x for p in partida.proyectiles
                    if p.vivo and p.bando is Bando.INVASION
                    and canon_y - p.caja().y <= 6]
        if not any(abs(x - canon_x) <= 1 for x in cercanas):
            return None
        libre_izq = all(abs(x - (canon_x - self.ESQUIVE)) > 1 for x in cercanas)
        libre_der = all(abs(x - (canon_x + self.ESQUIVE)) > 1 for x in cercanas)
        if libre_izq and canon_x > self.ESQUIVE:
            return (Orden.IZQUIERDA,) * self.ESQUIVE
        if libre_der and canon_x < derecha - self.ESQUIVE:
            return (Orden.DERECHA,) * self.ESQUIVE
        if canon_x > self.ESQUIVE:
            return (Orden.IZQUIERDA,) * self.ESQUIVE
        return (Orden.DERECHA,) * self.ESQUIVE

    def _apuntar(self, partida):
        ovni = partida.ovni
        if ovni is not None and ovni.vivo:
            return max(0, min(partida.limites.derecha, ovni.caja().x))

        velocidad = partida.canon.arma.velocidad
        cadencia = partida.formacion.cadencia
        sentido = partida.formacion.sentido
        canon_y = partida.canon.caja().y
        mejor, coste_mejor = None, 10 ** 9
        for i in partida.formacion.vivos_iter():
            c = i.caja()
            vuelo = max(1, (canon_y - 1 - c.y) // velocidad)
            previsto = c.x + (vuelo // cadencia) * sentido
            if previsto < 1 or previsto > partida.limites.derecha - 1:
                continue
            coste = abs(previsto - partida.canon.x) + (canon_y - c.y)
            if coste < coste_mejor:
                coste_mejor, mejor = coste, previsto
        return mejor
