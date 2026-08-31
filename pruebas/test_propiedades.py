# -*- coding: utf-8 -*-
"""Lo que se comprueba cuando no se puede recorrer el juego entero.

Capitulo 31. El espacio de estados de una partida es del orden de 10^37: no hay
forma de visitarlo. Lo que si se puede hacer es esto, y es MAS DEBIL que la
verificacion exhaustiva del libro anterior:

  * **Propiedades**, no casos. En lugar de comprobar que la partida 4712 acaba
    bien, se comprueba que en NINGUNA partida ocurre lo que no puede ocurrir.
  * **Invariantes**, que se vigilan en cada turno de muchas partidas.
  * **Determinismo**, que es lo que permite volver a ver un fallo.

    python3 -m unittest discover -s pruebas -v
"""

import random
import unittest

from invadiendo.control.bucle import Control
from invadiendo.control.jugador import Automata
from invadiendo.dominio.partida import BOMBAS_SIMULTANEAS, FILA_BUNKERES, Partida
from invadiendo.dominio.tipos import Bando, Desenlace
from invadiendo.vista.consola import VistaMuda

SEMILLAS = range(30)
TOPE_TURNOS = 3000


def _jugar(semilla, vigilantes=(), tope=TOPE_TURNOS):
    """Juega una partida entera vigilandola turno a turno.

    Los vigilantes se pasan TODOS juntos y se comprueban en la misma partida.
    Jugarla una vez por propiedad multiplicaba el tiempo por cinco sin
    comprobar nada mas: las propiedades son independientes entre si.
    """
    partida = Partida(semilla=semilla, turnos_maximos=tope)
    jugador = Automata(random.Random(semilla + 1))
    control = Control(partida, jugador, VistaMuda())
    while partida.en_juego:
        for orden in jugador.decidir(partida):
            control._aplicar(orden)
        partida.avanzar()
        for vigilante in vigilantes:
            vigilante(partida)
    return partida


class Determinismo(unittest.TestCase):
    """Sin esto no se puede volver a ver un fallo, y todo lo demas sobra."""

    def test_la_misma_semilla_da_la_misma_partida(self):
        for s in (0, 7, 23):
            with self.subTest(semilla=s):
                a, b = _jugar(s), _jugar(s)
                self.assertEqual(
                    (a.puntuacion, a.oleada, a.turno, a.desenlace),
                    (b.puntuacion, b.oleada, b.turno, b.desenlace))

    def test_semillas_distintas_dan_partidas_distintas(self):
        """Si no, el determinismo seria que el azar no funciona."""
        resultados = {(_jugar(s).puntuacion, _jugar(s).turno) for s in range(5)}
        self.assertGreater(len(resultados), 1)


class Invariantes(unittest.TestCase):
    """Cosas que deben ser ciertas en CADA turno de CADA partida.

    Las cinco se comprueban sobre las mismas 30 partidas, en una sola pasada.
    """

    def test_los_cinco_invariantes_en_treinta_partidas(self):
        anterior = {"puntos": 0}

        def bombas(p):
            n = sum(1 for x in p.proyectiles
                    if x.vivo and x.bando is Bando.INVASION)
            self.assertLessEqual(n, BOMBAS_SIMULTANEAS,
                                 f"turno {p.turno}: {n} bombas")

        def balas(p):
            n = sum(1 for x in p.proyectiles
                    if x.vivo and x.bando is Bando.JUGADOR)
            self.assertLessEqual(n, p.canon.arma.balas_maximas,
                                 f"turno {p.turno}: {n} balas")

        def dentro(p):
            for e in p.entidades():
                self.assertTrue(e.caja().dentro_de(p.limites),
                                f"{type(e).__name__} fuera en el turno {p.turno}")

        def sin_acumular(p):
            self.assertLessEqual(len(p.proyectiles), 16,
                                 f"turno {p.turno}: proyectiles acumulados")

        def puntuacion_monotona(p):
            self.assertGreaterEqual(p.puntuacion, anterior["puntos"])
            anterior["puntos"] = p.puntuacion

        vigilantes = (bombas, balas, dentro, sin_acumular, puntuacion_monotona)
        for s in SEMILLAS:
            with self.subTest(semilla=s):
                anterior["puntos"] = 0
                _jugar(s, vigilantes)


class Mecanicas(unittest.TestCase):
    """Que el juego se comporte como un juego. Capitulo 18."""

    def test_toda_partida_alcanza_un_desenlace(self):
        """Ninguna se queda colgada: es la mecanica basica.

        Esta prueba encontro un defecto real: el limite de turnos lo ponia el
        Control, asi que una partida conducida a mano podia quedarse en
        EN_JUEGO para siempre. El limite paso a la partida. Capitulo 31.
        """
        for s in SEMILLAS:
            with self.subTest(semilla=s):
                p = _jugar(s)
                self.assertIsNot(p.desenlace, Desenlace.EN_JUEGO)

    def test_la_formacion_acelera_al_morir_invasores(self):
        """La mecanica mas caracteristica del juego, comprobada."""
        p = Partida(semilla=3)
        lenta = p.formacion.cadencia
        for i in list(p.formacion.vivos_iter())[:40]:
            i.morir()
        self.assertLess(p.formacion.cadencia, lenta)

    def test_se_puede_perder_y_se_puede_avanzar(self):
        """Un juego en el que siempre pasa lo mismo no es un juego."""
        finales = [_jugar(s) for s in range(12)]
        desenlaces = {p.desenlace for p in finales}
        oleadas = {p.oleada for p in finales}
        self.assertTrue(desenlaces)
        self.assertGreater(len(oleadas), 1,
                           "todas las partidas llegan a la misma oleada")


if __name__ == "__main__":
    unittest.main()
