# -*- coding: utf-8 -*-
"""Habilidades: algo que una entidad TIENE, no algo que ES.

Capitulo 11, y es el corazon del argumento contra la herencia para variar
comportamiento. Con subclases haria falta `InvasorConEscudo`, `InvasorRapido`,
`InvasorConEscudoYRapido`... Componiendolas, unas pocas habilidades sirven a
los tres bandos: agresor, defensor y obstaculo.

Y son tambien lo que hace que una oleada no se parezca a la anterior
(capitulo 30). La fabrica reparte habilidades distintas segun el numero de
oleada, y ni el invasor ni la partida se enteran: **la dificultad crece sin
que exista una clase por nivel**. Con subclases, la oleada 7 exigiria
`InvasorArtilleroConEscudoQueZigzaguea`.
"""

from abc import ABC, abstractmethod


class Habilidad(ABC):
    """Se otorga desde fuera (capitulo 26). Nadie se la fabrica a si mismo."""

    __slots__ = ()
    nombre = "ninguna"

    @abstractmethod
    def absorbe_impacto(self, portador) -> bool:
        """¿Se come este impacto? True = el portador no lo sufre.

        POSCONDICION: la sucesion de respuestas a llamadas sucesivas debe
        terminar dando False. Una habilidad que absorba siempre convierte a su
        portador en indestructible y hace que la oleada no se despeje nunca.

        No es un capricho: es la clausula que faltaba y que dejaba pasar una
        implementacion que cumplia la firma y rompia el juego. Capitulo 15.
        """

    def al_avanzar(self, portador, mundo) -> None:
        """Oportunidad de hacer algo cada turno. Por omision, nada."""


class SinHabilidad(Habilidad):
    __slots__ = ()
    nombre = "ninguna"

    def absorbe_impacto(self, portador) -> bool:
        return False


class Escudo(Habilidad):
    """Aguanta un numero de impactos y se gasta."""

    __slots__ = ("cargas",)
    nombre = "escudo"

    def __init__(self, cargas: int = 1):
        self.cargas = cargas

    def absorbe_impacto(self, portador) -> bool:
        if self.cargas > 0:
            self.cargas -= 1
            return True
        return False


class Regeneracion(Habilidad):
    """Recupera una carga cada tantos turnos. La usan los bunkeres."""

    __slots__ = ("cada", "_cuenta")
    nombre = "regeneracion"

    def __init__(self, cada: int = 120):
        self.cada = cada
        self._cuenta = 0

    def absorbe_impacto(self, portador) -> bool:
        return False

    def al_avanzar(self, portador, mundo) -> None:
        self._cuenta += 1
        if self._cuenta >= self.cada:
            self._cuenta = 0
            portador.reparar()


class Artillero(Habilidad):
    """Dispara por su cuenta, ademas de lo que decida la estrategia.

    La estrategia del capitulo 21 elige UN tirador por turno para toda la
    formacion. Un artillero no espera su turno: suelta la suya cada tantos
    pasos. De ahi que a partir de cierta oleada la lluvia sea otra sin haber
    tocado la estrategia.
    """

    __slots__ = ("cada", "_cuenta")
    nombre = "artillero"

    def __init__(self, cada: int = 25):
        if cada <= 0:
            raise ValueError("disparar cada cero turnos es disparar siempre")
        self.cada = cada
        self._cuenta = 0

    def absorbe_impacto(self, portador) -> bool:
        return False

    def al_avanzar(self, portador, mundo) -> None:
        self._cuenta += 1
        if self._cuenta < self.cada:
            return
        self._cuenta = 0
        x, y = portador.posicion_de_disparo()
        # Se PIDE soltar la bomba; no se mete la mano en la lista de
        # proyectiles. Quien decide si cabe otra es la partida (capitulo 7).
        mundo.soltar_bomba(x, y)


class Zigzag(Habilidad):
    """Se desplaza a un lado y a otro por su cuenta, ademas de lo que haga
    la formacion.

    Un invasor no decide cuando avanza la formacion ---eso es del conjunto,
    capitulo 11---, pero si puede moverse ademas. Es lo que rompe la retícula
    perfecta a partir de cierta oleada y obliga a apuntar de otra manera.
    """

    __slots__ = ("cada", "amplitud", "_cuenta", "_sentido", "_desviacion")
    nombre = "zigzag"

    def __init__(self, cada: int = 8, amplitud: int = 2):
        if cada <= 0 or amplitud <= 0:
            raise ValueError("un zigzag sin ritmo o sin amplitud no es un zigzag")
        self.cada = cada
        self.amplitud = amplitud
        self._cuenta = 0
        self._sentido = 1
        self._desviacion = 0

    def absorbe_impacto(self, portador) -> bool:
        return False

    def al_avanzar(self, portador, mundo) -> None:
        self._cuenta += 1
        if self._cuenta < self.cada:
            return
        self._cuenta = 0
        if abs(self._desviacion + self._sentido) > self.amplitud:
            self._sentido = -self._sentido
        destino = portador.caja().desplazada(dx=self._sentido)
        # Si el desvio lo sacaria del tablero, se queda: el limite del mundo
        # no lo negocia una habilidad.
        if not destino.dentro_de(mundo.limites):
            self._sentido = -self._sentido
            return
        self._desviacion += self._sentido
        portador.desplazar(dx=self._sentido)


class Combinada(Habilidad):
    """Varias habilidades en una sola. Es el argumento del libro, en diez lineas.

    Con herencia, un invasor con escudo Y regeneracion exige la clase
    `InvasorConEscudoYRegeneracion`; anadir una tercera habilidad convierte
    cuatro clases en ocho. Componiendolas no hay ninguna clase nueva: hay una
    lista.

    POSCONDICION (capitulo 15): esta habilidad termina cediendo si todas las
    que contiene terminan cediendo. No puede garantizar mas que lo que le den,
    y por eso la clausula se hereda hacia dentro en lugar de reinventarse.
    """

    __slots__ = ("_partes",)
    nombre = "combinada"

    def __init__(self, *partes: Habilidad):
        if len(partes) < 2:
            raise ValueError("combinar menos de dos habilidades no es combinar")
        self._partes = partes

    @property
    def partes(self):
        return self._partes

    def absorbe_impacto(self, portador) -> bool:
        # `any` se para en la primera que se lo come: un impacto gasta una
        # carga, no todas.
        return any(h.absorbe_impacto(portador) for h in self._partes)

    def al_avanzar(self, portador, mundo) -> None:
        for h in self._partes:
            h.al_avanzar(portador, mundo)


SIN_HABILIDAD = SinHabilidad()
