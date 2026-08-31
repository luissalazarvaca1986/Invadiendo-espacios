# -*- coding: utf-8 -*-
"""El jugador humano, las recompensas y las oleadas que cambian.

Capitulos 28, 29 y 30. Lo que se comprueba aqui no es que el codigo se
ejecute: es que las CLAUSULAS que el juego promete se cumplen.

    python3 -m unittest discover -s pruebas -v
"""

import os
import time
import unittest

from invadiendo.control.bucle import Control
from invadiendo.control.jugador import Automata, Humano, Jugador
from invadiendo.dominio.arma import (Arma, MEJORAS, Mejora, Perforacion,
                                     TiroDoble, TiroRapido)
from invadiendo.dominio.canon import Canon
from invadiendo.dominio.disparo import Bala, BalaPerforante
from invadiendo.dominio.geometria import Caja
from invadiendo.dominio.habilidad import Artillero, Zigzag
from invadiendo.dominio.partida import Partida
from invadiendo.dominio.recompensa import Recompensa
from invadiendo.dominio.tipos import Desenlace
from invadiendo.patrones.entrada import (AdaptadorTeclado, Orden,
                                         TecladoGuardado, TecladoTerminal)
from invadiendo.patrones.fabrica import FabricaDeOleadas
from invadiendo.vista.consola import VistaMuda


class MundoDeMentira:
    """Lo minimo que un arma o una recompensa necesitan de un mundo."""

    def __init__(self, ancho=44, alto=24, balas=0):
        self.limites = Caja(0, 0, ancho, alto)
        self._balas = balas

    def balas_en_vuelo(self):
        return self._balas


class Mejoras(unittest.TestCase):
    """Capitulo 29: cada mejora cambia una cosa, y se apilan."""

    def test_el_arma_basica_dispara_una_bala(self):
        balas = Arma().disparar(20, 21)
        self.assertEqual(1, len(balas))
        self.assertNotIsInstance(balas[0], BalaPerforante)

    def test_el_tiro_doble_dispara_dos(self):
        balas = TiroDoble(Arma()).disparar(20, 21)
        self.assertEqual(2, len(balas))
        self.assertEqual({19, 21}, {b.caja().x for b in balas})

    def test_el_tiro_rapido_sube_las_dos_cifras(self):
        base, rapido = Arma(), TiroRapido(Arma())
        self.assertGreater(rapido.balas_maximas, base.balas_maximas)
        self.assertGreater(rapido.velocidad, base.velocidad)

    def test_la_perforacion_cambia_la_bala_y_no_su_numero(self):
        balas = Perforacion(Arma()).disparar(20, 21)
        self.assertEqual(1, len(balas))
        self.assertIsInstance(balas[0], BalaPerforante)

    def test_el_orden_en_que_se_apilan_no_cambia_el_resultado(self):
        """La clausula que justifica que sean decoradores y no un `if`."""
        una = TiroDoble(Perforacion(Arma()))
        otra = Perforacion(TiroDoble(Arma()))
        for arma in (una, otra):
            balas = arma.disparar(20, 21)
            self.assertEqual(2, len(balas), arma.mejoras())
            self.assertTrue(all(isinstance(b, BalaPerforante) for b in balas),
                            arma.mejoras())
        self.assertEqual(una.balas_maximas, otra.balas_maximas)

    def test_las_tres_a_la_vez(self):
        arma = Arma()
        for m in MEJORAS:
            arma = m(arma)
        self.assertEqual({"doble", "rapido", "perforante"}, set(arma.mejoras()))

    def test_una_mejora_es_un_arma_de_pleno_derecho(self):
        """Capitulo 15: se puede usar donde se use un arma, sin excepciones."""
        for clase in MEJORAS:
            with self.subTest(mejora=clase.__name__):
                arma = clase(Arma())
                self.assertIsInstance(arma, Arma)
                self.assertGreaterEqual(arma.balas_maximas, 1)
                self.assertGreaterEqual(arma.velocidad, 1)
                self.assertTrue(arma.disparar(20, 21))


class BalaQueAtraviesa(unittest.TestCase):
    """Capitulo 29: quien decide si el proyectil sigue es el proyectil."""

    def test_una_bala_normal_se_para_en_el_primero(self):
        b = Bala(10, 10)
        b.impactar()
        self.assertFalse(b.vivo)

    def test_una_perforante_aguanta_varios_y_termina_muriendo(self):
        b = BalaPerforante(10, 10, atraviesa=3)
        b.impactar(); self.assertTrue(b.vivo)
        b.impactar(); self.assertTrue(b.vivo)
        b.impactar(); self.assertFalse(b.vivo)

    def test_perforar_menos_de_dos_no_es_perforar(self):
        with self.assertRaises(ValueError):
            Perforacion(Arma(), atraviesa=1)


class RecompensaQueCae(unittest.TestCase):
    """Capitulo 29: cae, se recoge, y el canon cambia de arma."""

    def test_baja_una_fila_cada_tantos_turnos(self):
        mundo = MundoDeMentira()
        r = Recompensa(Caja(10, 5), TiroDoble, cada=3)
        for _ in range(2):
            r.avanzar(mundo)
        self.assertEqual(5, r.caja().y)
        r.avanzar(mundo)
        self.assertEqual(6, r.caja().y)

    def test_si_llega_abajo_se_pierde(self):
        mundo = MundoDeMentira(alto=10)
        r = Recompensa(Caja(10, 8), TiroDoble, cada=1)
        for _ in range(5):
            if r.vivo:
                r.avanzar(mundo)
        self.assertFalse(r.vivo)

    def test_recogerla_pone_la_mejora_en_el_canon(self):
        p = Partida(semilla=1)
        self.assertEqual((), p.canon.mejoras())
        c = p.canon.caja()
        p.recompensas.append(Recompensa(Caja(c.x, c.y), TiroDoble))
        p.avanzar()
        self.assertIn("doble", p.canon.mejoras())

    def test_la_misma_mejora_dos_veces_no_se_apila(self):
        """La cifra que lo obliga: cada doble DUPLICA las balas por disparo."""
        canon = Canon(Caja(20, 22))
        self.assertTrue(canon.mejorar(TiroDoble))
        self.assertFalse(canon.mejorar(TiroDoble))
        self.assertEqual(("doble",), canon.mejoras())

    def test_una_rafaga_entra_entera_o_no_entra(self):
        """El invariante que rompio el tiro doble: nunca mas balas de las que
        el arma permite. Lo encontro una prueba de propiedades."""
        canon = Canon(Caja(20, 22), arma=TiroDoble(Arma()))
        maximas = canon.arma.balas_maximas
        self.assertEqual([], canon.disparar(MundoDeMentira(balas=maximas - 1)))
        self.assertEqual(2, len(canon.disparar(MundoDeMentira(balas=maximas - 2))))


class HabilidadesDeLaInvasion(unittest.TestCase):
    """Capitulo 30: los enemigos cambian con el nivel, sin una clase por nivel."""

    def test_el_artillero_dispara_por_su_cuenta_y_respeta_el_limite(self):
        p = Partida(semilla=1)
        invasor = next(p.formacion.vivos_iter())
        h = Artillero(cada=1)
        antes = p.bombas_en_vuelo()
        for _ in range(20):
            h.al_avanzar(invasor, p)
        self.assertGreater(p.bombas_en_vuelo(), antes)
        self.assertLessEqual(p.bombas_en_vuelo(), 3)

    def test_el_zigzag_no_saca_a_nadie_del_tablero(self):
        p = Partida(semilla=1)
        invasor = next(p.formacion.vivos_iter())
        h = Zigzag(cada=1, amplitud=3)
        for _ in range(200):
            h.al_avanzar(invasor, p)
            self.assertTrue(invasor.caja().dentro_de(p.limites))

    def test_cada_oleada_trae_algo_que_la_anterior_no_tenia(self):
        fabrica = FabricaDeOleadas()
        vistas = set()
        crecio = 0
        for numero in range(1, 11):
            nombres = {i._habilidad.nombre
                       for i in fabrica.crear(numero).vivos_iter()}
            if nombres - vistas:
                crecio += 1
            vistas |= nombres
        self.assertGreaterEqual(crecio, 4,
                                "la dificultad tiene que cambiar de verdad")

    def test_toda_oleada_reparte_recompensas(self):
        fabrica = FabricaDeOleadas()
        for numero in range(1, 11):
            cargas = [i.carga for i in fabrica.crear(numero).vivos_iter()
                      if i.carga is not None]
            with self.subTest(oleada=numero):
                self.assertTrue(cargas)
                self.assertTrue(all(issubclass(c, Mejora) for c in cargas))

    def test_la_misma_oleada_se_compone_siempre_igual(self):
        """Sin esto no se puede repetir una partida (capitulo 31)."""
        a = FabricaDeOleadas().crear(7)
        b = FabricaDeOleadas().crear(7)
        self.assertEqual([i.caja() for i in a.vivos_iter()],
                         [i.caja() for i in b.vivos_iter()])
        self.assertEqual([i.carga for i in a.vivos_iter()],
                         [i.carga for i in b.vivos_iter()])


class JugadorHumano(unittest.TestCase):
    """Capitulo 28: se prueba sin teclado, sin terminal y sin tiempo real."""

    def test_es_un_jugador_como_el_automata(self):
        self.assertTrue(issubclass(Humano, Jugador))

    def test_traduce_lo_que_se_pulsa(self):
        teclado = TecladoGuardado(("a",), ("d", " "), ())
        h = Humano(teclado)
        self.assertEqual((Orden.IZQUIERDA,), h.decidir(None))
        self.assertEqual((Orden.DERECHA, Orden.DISPARAR), h.decidir(None))
        self.assertEqual((), h.decidir(None))

    def test_lo_que_no_significa_nada_no_llega_al_juego(self):
        self.assertEqual((), Humano(TecladoGuardado(("ñ", "7"))).decidir(None))

    def test_se_mueve_de_verdad_por_el_bucle(self):
        p = Partida(semilla=3, turnos_maximos=3)
        antes = p.canon.x
        Control(p, Humano(TecladoGuardado(("d",), ("d",), ("d",))),
                VistaMuda()).ejecutar()
        self.assertEqual(antes + 3, p.canon.x)

    def test_salir_es_un_desenlace_y_no_un_break(self):
        p = Partida(semilla=3)
        Control(p, Humano(TecladoGuardado(("q",))), VistaMuda()).ejecutar()
        self.assertIs(Desenlace.ABANDONADA, p.desenlace)


class TecladoDeVerdad(unittest.TestCase):
    """Lo unico que un teclado de mentira NO puede comprobar.

    Capitulo 28. Las dos cosas que se prueban aqui fallaron con el aparato
    delante y pasaban con el doble de prueba, porque el doble no tiene dos
    buzones ni manda secuencias de escape.
    """

    def setUp(self):
        try:
            import pty
        except ImportError:                       # pragma: no cover
            self.skipTest("sin pseudo-terminales en este sistema")
        self._pty = pty
        self.maestro, esclavo = pty.openpty()
        self.flujo = os.fdopen(esclavo, "r")

    def tearDown(self):
        self.flujo.close()
        os.close(self.maestro)

    def _leer(self, pulsaciones: bytes):
        with TecladoTerminal(self.flujo) as teclado:
            self.assertEqual((), teclado.teclas(), "no debe bloquear")
            os.write(self.maestro, pulsaciones)
            time.sleep(0.1)
            return teclado.teclas()

    def test_una_rafaga_llega_entera(self):
        """`read(1)` se traia la rafaga al buzon de Python y `select` decia
        que no habia nada: de tres teclas seguidas llegaba una."""
        self.assertEqual(("a", "d", " "), self._leer(b"ad "))

    def test_la_flecha_izquierda_no_mueve_a_la_derecha(self):
        """La flecha manda `ESC [ D`, y esa `D` suelta es «derecha»."""
        teclas = self._leer(b"\x1b[D\x1b[C")
        self.assertEqual(2, len(teclas), teclas)
        a = AdaptadorTeclado()
        self.assertEqual((Orden.IZQUIERDA, Orden.DERECHA),
                         tuple(a.traducir(t) for t in teclas))


class NadaDeEstoRompeLoAnterior(unittest.TestCase):
    """Lo nuevo no puede haberse llevado por delante lo que ya funcionaba."""

    def _jugar(self, semilla):
        import random
        p = Partida(semilla=semilla)
        Control(p, Automata(random.Random(semilla + 1)), VistaMuda()).ejecutar()
        return p

    def test_la_misma_semilla_sigue_dando_la_misma_partida(self):
        a, b = self._jugar(11), self._jugar(11)
        self.assertEqual((a.puntuacion, a.oleada, a.turno, a.desenlace),
                         (b.puntuacion, b.oleada, b.turno, b.desenlace))

    def test_toda_partida_sigue_alcanzando_un_desenlace(self):
        for semilla in range(6):
            with self.subTest(semilla=semilla):
                self.assertIsNot(Desenlace.EN_JUEGO,
                                 self._jugar(semilla).desenlace)
