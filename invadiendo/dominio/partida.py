# -*- coding: utf-8 -*-
"""La partida: el modelo. No sabe dibujarse y no quiere saberlo.

Capitulo 27. Esta clase es «lo que el juego ES». Como se ve es de la vista, y
quien traduce las teclas en ordenes es del control. Aqui no hay ni un `print`.

Orquesta, que no es lo mismo que hacer el trabajo de todos: le pide a la
formacion que avance ---ella sabra como---, a la estrategia que elija tirador,
al canon que dispare. Y publica lo que ocurre sin saber quien escucha.
"""

import random
from typing import List, Optional

from ..estrategias.disparo import AlAzar, EstrategiaDisparo
from ..patrones.eventos import Suceso, Sucesos
from ..patrones.fabrica import FabricaDeOleadas
from .arma import MEJORAS, Arma
from .bunker import Bunker
from .canon import Canon
from .disparo import Bomba, Proyectil
from .geometria import Caja
from .habilidad import SIN_HABILIDAD, Habilidad
from .recompensa import Recompensa
from .tipos import Bando, Desenlace

ANCHO = 44
ALTO = 24
FILA_CANON = 22
FILA_BUNKERES = 19
BOMBAS_SIMULTANEAS = 3
BONO_OLEADA = 50
# Cada cuantos turnos baja una recompensa. Mas despacio que una bomba a
# proposito: si cayera igual de rapido no se podria llegar, y una recompensa
# inalcanzable es una recompensa que no existe.
CAIDA_RECOMPENSA = 3


class Partida:
    """El estado del juego y las reglas que lo gobiernan."""

    def __init__(self, semilla: int = 0,
                 fabrica: Optional[FabricaDeOleadas] = None,
                 estrategia: Optional[EstrategiaDisparo] = None,
                 sucesos: Optional[Sucesos] = None,
                 arma: Optional[Arma] = None,
                 habilidad_canon: Habilidad = SIN_HABILIDAD,
                 habilidad_bunkeres: Optional[Habilidad] = None,
                 ancho: int = ANCHO, alto: int = ALTO,
                 turnos_maximos: Optional[int] = None):
        # Todo lo de fuera entra por el constructor: el azar incluido. Sin eso
        # la partida no se puede repetir, y sin repetirla no se puede probar
        # (capitulo 26).
        self.limites = Caja(0, 0, ancho, alto)
        self._azar = random.Random(semilla)
        self._fabrica = fabrica or FabricaDeOleadas()
        self._estrategia = estrategia or AlAzar()
        self.sucesos = sucesos or Sucesos()

        self.oleada = 1
        self.puntuacion = 0
        self.turno = 0
        self.turnos_maximos = turnos_maximos
        self.desenlace = Desenlace.EN_JUEGO

        self.formacion = self._fabrica.crear(self.oleada)
        self.canon = Canon(Caja(ancho // 2, FILA_CANON), 3, arma,
                           habilidad_canon)
        self.bunkeres: List[Bunker] = [
            Bunker(Caja(5 + b * 11, FILA_BUNKERES, 4, 1), 3,
                   habilidad_bunkeres or SIN_HABILIDAD)
            for b in range(4)]
        self.proyectiles: List[Proyectil] = []
        self.recompensas: List[Recompensa] = []
        self.ovni = None

    # ------------------------------------------------------------------
    #  Consultas
    # ------------------------------------------------------------------
    @property
    def en_juego(self) -> bool:
        return self.desenlace is Desenlace.EN_JUEGO

    def balas_en_vuelo(self) -> int:
        return sum(1 for p in self.proyectiles
                   if p.vivo and p.bando is Bando.JUGADOR)

    def bombas_en_vuelo(self) -> int:
        return sum(1 for p in self.proyectiles
                   if p.vivo and p.bando is Bando.INVASION)

    def entidades(self):
        """Todo lo que ocupa un sitio. La vista no necesita saber mas.

        Anadir las recompensas fue esta linea. La vista no se toco: pide caja
        y simbolo a lo que le den, y una recompensa sabe dar las dos cosas.
        Capitulos 10 y 27."""
        yield from self.formacion.vivos_iter()
        yield from (b for b in self.bunkeres if b.vivo)
        yield from (r for r in self.recompensas if r.vivo)
        yield from (p for p in self.proyectiles if p.vivo)
        if self.ovni is not None and self.ovni.vivo:
            yield self.ovni
        if self.canon.vivo:
            yield self.canon

    # ------------------------------------------------------------------
    #  Ordenes del jugador. El control las traduce; aqui solo se obedecen.
    # ------------------------------------------------------------------
    def mover_canon(self, dx: int) -> None:
        self.canon.mover(dx, self)

    def disparar(self) -> None:
        # Un disparo puede ser mas de una bala desde que existe el tiro doble.
        self.proyectiles.extend(self.canon.disparar(self))

    def abandonar(self) -> None:
        """El jugador se va. Es un desenlace mas, no un caso especial."""
        if self.en_juego:
            self._terminar(Desenlace.ABANDONADA)

    def soltar_bomba(self, x: int, y: int) -> bool:
        """Se pide, no se mete la mano en la lista.

        Lo usan la estrategia de la formacion y la habilidad `Artillero`. Que
        quepan tres bombas a la vez es una regla de la partida, y tiene que
        valer para todo el que suelte una."""
        if self.bombas_en_vuelo() >= BOMBAS_SIMULTANEAS:
            return False
        self.proyectiles.append(Bomba(x, y))
        return True

    # ------------------------------------------------------------------
    #  Un turno
    # ------------------------------------------------------------------
    def avanzar(self) -> None:
        if not self.en_juego:
            return
        self.turno += 1
        # El limite es de la partida, no de quien la conduce. Antes lo ponia el
        # Control, y eso dejaba a la partida en «EN_JUEGO» para siempre si
        # alguien la hacia avanzar a mano: lo encontro una prueba de
        # propiedades, no una lectura. Capitulo 31.
        if self.turnos_maximos is not None and self.turno > self.turnos_maximos:
            self.turno -= 1
            self._terminar(Desenlace.LIMITE_DE_TURNOS)
            return

        for p in list(self.proyectiles):
            if p.vivo:
                p.avanzar(self)
        self.proyectiles = [p for p in self.proyectiles if p.vivo]

        for r in list(self.recompensas):
            if r.vivo:
                r.avanzar(self)
        self._recoger_recompensas()

        if self.formacion.despejada:
            self._siguiente_oleada()
            return

        self.formacion.avanzar(self)
        for b in self.bunkeres:
            b.avanzar(self)

        if self.formacion.fila_mas_baja() >= FILA_BUNKERES:
            self._terminar(Desenlace.FORMACION_ABAJO)
            return

        self._quiza_disparar()
        self._quiza_ovni()

    def _recoger_recompensas(self) -> None:
        """Quien ve al canon y a la recompensa a la vez es la partida."""
        if self.canon.vivo:
            caja = self.canon.caja()
            for r in self.recompensas:
                if r.vivo and r.caja().corta(caja):
                    nueva = self.canon.mejorar(r.mejora)
                    r.morir()
                    # Una repetida se recoge igual ---no se queda ahi
                    # estorbando---, pero no suma. El suceso lo dice.
                    self.sucesos.publicar(Suceso.RECOMPENSA_RECOGIDA,
                                          mejora=r.mejora.nombre,
                                          nueva=nueva,
                                          puestas=self.canon.mejoras())
        self.recompensas = [r for r in self.recompensas if r.vivo]

    def _soltar_recompensa(self, entidad) -> None:
        """La nave sabe que lleva; soltarlo es de quien ve el tablero."""
        carga = entidad.carga
        if carga is None:
            return
        c = entidad.caja()
        self.recompensas.append(
            Recompensa(Caja(c.x, c.y), carga, CAIDA_RECOMPENSA))
        self.sucesos.publicar(Suceso.RECOMPENSA_SOLTADA, mejora=carga.nombre)

    def _quiza_disparar(self) -> None:
        if self._azar.random() >= 0.10 + 0.01 * self.oleada:
            return
        tirador = self._estrategia.elegir(
            self.formacion.tiradores(), self.canon.x, self._azar)
        if tirador is not None:
            x, y = tirador.posicion_de_disparo()
            self.soltar_bomba(x, y)

    def _quiza_ovni(self) -> None:
        if self.ovni is not None and self.ovni.vivo:
            self.ovni.avanzar(self)
            return
        self.ovni = None
        if self._azar.random() < 0.01:
            desde_izquierda = self._azar.random() < 0.5
            x = 0 if desde_izquierda else self.limites.derecha
            from .ovni import Ovni
            # El OVNI siempre trae algo: es lo que hace que valga la pena
            # perseguirlo. Cual, depende de la oleada, y sin azar para que la
            # partida se pueda repetir (capitulo 31).
            self.ovni = Ovni(Caja(x, 0), 1 if desde_izquierda else -1,
                             carga=MEJORAS[self.oleada % len(MEJORAS)])

    def _siguiente_oleada(self) -> None:
        self.oleada += 1
        self.puntuacion += BONO_OLEADA
        self.formacion = self._fabrica.crear(self.oleada)
        self.proyectiles = [p for p in self.proyectiles
                            if p.bando is Bando.JUGADOR and p.vivo]
        # Lo que ya cae se conserva: la oleada cambia, el tablero no se barre.
        self.recompensas = [r for r in self.recompensas if r.vivo]
        self.sucesos.publicar(Suceso.OLEADA_DESPEJADA, numero=self.oleada)

    def _terminar(self, desenlace: Desenlace) -> None:
        self.desenlace = desenlace
        self.sucesos.publicar(Suceso.PARTIDA_TERMINADA,
                              puntuacion=self.puntuacion, oleada=self.oleada,
                              desenlace=desenlace)

    # ------------------------------------------------------------------
    #  Impactos. Quien decide que alguien muere es la partida: es la unica
    #  que ve a los dos a la vez (capitulo 6).
    # ------------------------------------------------------------------
    def resolver_impactos(self, proyectil: Proyectil) -> None:
        if not proyectil.vivo:
            return
        caja = proyectil.caja()

        for b in self.bunkeres:
            if b.vivo and b.caja().corta(caja):
                b.recibir_impacto()
                # Un bunker para cualquier cosa, incluso lo que atraviesa
                # invasores: es un muro, no un enemigo.
                proyectil.morir()
                self.sucesos.publicar(Suceso.BUNKER_DANADO,
                                      resistencia=b.resistencia)
                return

        if proyectil.bando is Bando.JUGADOR:
            if self.ovni is not None and self.ovni.vivo \
                    and self.ovni.caja().corta(caja):
                self.puntuacion += self.ovni.puntos
                self.ovni.recibir_impacto()
                self._soltar_recompensa(self.ovni)
                # Que el proyectil siga o no es del proyectil, no de aqui:
                # una bala perforante atraviesa y una normal se para.
                proyectil.impactar()
                self.sucesos.publicar(Suceso.OVNI_ABATIDO,
                                      puntos=self.puntuacion)
                return
            invasor = self.formacion.impactado(proyectil)
            if invasor is not None:
                proyectil.impactar()
                if invasor.recibir_impacto():
                    self.puntuacion += invasor.puntos
                    self._soltar_recompensa(invasor)
                    self.sucesos.publicar(Suceso.INVASOR_ABATIDO,
                                          puntos=self.puntuacion,
                                          tipo=invasor.tipo)
                return
        else:
            if self.canon.vivo and self.canon.caja().corta(caja):
                proyectil.impactar()
                muerto = self.canon.recibir_impacto()
                self.sucesos.publicar(Suceso.CANON_ALCANZADO,
                                      vidas=self.canon.vidas)
                if muerto:
                    self._terminar(Desenlace.SIN_VIDAS)
                return
