# -*- coding: utf-8 -*-
"""Lo que un contrato promete y el lenguaje no comprueba.

Capitulos 6, 12 y 15. Aqui estan las clausulas de comportamiento que ni Python
ni un compilador pueden verificar: que un objeto no pueda nacer roto, que un
sustituto pueda ocupar el sitio de su base, y que una habilidad termine
cediendo.

    python3 -m unittest discover -s pruebas -v
"""

import unittest

from invadiendo.dominio.canon import Canon
from invadiendo.dominio.entidad import Colisionable, Entidad
from invadiendo.dominio.formacion import Formacion
from invadiendo.dominio.geometria import Caja
from invadiendo.dominio.habilidad import (Artillero, Combinada, Escudo, Habilidad,
                                          Regeneracion, SinHabilidad, Zigzag)
from invadiendo.dominio.invasor import Invasor
from invadiendo.dominio.tipos import TipoInvasor


def _todas_las_subclases(base):
    for c in base.__subclasses__():
        yield c
        yield from _todas_las_subclases(c)


def _cede(habilidad, intentos=1000):
    """La poscondicion del capitulo 15, escrita una sola vez.

    La usan la guardia y su contraejemplo. Si viviera dos veces, una de las
    dos podria dejar de decir lo que dice la otra.
    """
    return any(not habilidad.absorbe_impacto(None) for _ in range(intentos))


class Invariantes(unittest.TestCase):
    """Capitulo 6: hay objetos que no deberian poder existir."""

    def test_un_invasor_no_nace_fuera_de_la_formacion(self):
        with self.assertRaises(ValueError):
            Invasor(TipoInvasor.PULPO, -3, 0, Caja(2, 1))

    def test_una_formacion_vacia_no_es_una_formacion(self):
        with self.assertRaises(ValueError):
            Formacion([])

    def test_un_canon_nace_con_al_menos_una_vida(self):
        with self.assertRaises(ValueError):
            Canon(Caja(20, 22), vidas=0)


#  Habilidades que no se pueden construir sin argumentos. Se listan aqui
#  A PROPOSITO en lugar de saltarlas: si manana aparece una habilidad nueva
#  que tampoco se construye sola, la prueba FALLA y obliga a anadirla. Una
#  poscondicion que se comprueba en unas habilidades y en otras no, no
#  comprueba nada (capitulo 15).
EJEMPLOS = {
    "Combinada": lambda: Combinada(Escudo(1), Regeneracion(cada=3)),
}


def _un_ejemplo(clase):
    fabrica = EJEMPLOS.get(clase.__name__)
    return fabrica() if fabrica is not None else clase()


class ContratoDeHabilidad(unittest.TestCase):
    """Capitulo 15: la poscondicion que la firma no puede expresar."""

    def test_toda_habilidad_termina_cediendo(self):
        for clase in _todas_las_subclases(Habilidad):
            with self.subTest(habilidad=clase.__name__):
                h = _un_ejemplo(clase)
                self.assertTrue(
                    _cede(h),
                    f"{clase.__name__} absorbe siempre: su portador seria "
                    f"indestructible y la oleada no se despejaria nunca")

    def test_un_escudo_se_gasta(self):
        e = Escudo(cargas=2)
        self.assertTrue(e.absorbe_impacto(None))
        self.assertTrue(e.absorbe_impacto(None))
        self.assertFalse(e.absorbe_impacto(None))

    def test_la_poscondicion_caza_a_una_habilidad_que_no_cede(self):
        """Que la guardia tenga dientes, y no solo que pase.

        Es el contraejemplo del capitulo 15: una habilidad que cumple la
        firma ---tiene el metodo, devuelve un booleano, no falla nunca--- y
        aun asi incumple lo que la base promete.

        No hereda de `Habilidad` a proposito, y el motivo es el hallazgo:
        al escribirla heredando, la guardia de arriba la encontro sola por
        `__subclasses__()` y fallo. Es la demostracion de que la guardia
        tiene dientes, y a la vez la razon de que el contraejemplo no pueda
        vivir dentro de la jerarquia que vigila.
        """

        class HabilidadInmortal:
            """Absorbe cualquier impacto. Nada mas."""

            nombre = "inmortal"

            def absorbe_impacto(self, portador) -> bool:
                return True

        self.assertFalse(
            _cede(HabilidadInmortal()),
            "el contraejemplo ha dejado de serlo: ahora cede")

    def test_el_escudo_si_pasa_la_misma_prueba(self):
        """El otro lado del contraejemplo: el predicado no dice que no a todo."""
        self.assertTrue(_cede(Escudo(cargas=2)))


class Sustituibilidad(unittest.TestCase):
    """Capitulo 15: un hijo tiene que poder ocupar el sitio de su base."""

    def test_toda_entidad_sabe_avanzar_y_dar_su_caja(self):
        for clase in _todas_las_subclases(Entidad):
            with self.subTest(entidad=clase.__name__):
                self.assertFalse(
                    getattr(clase.avanzar, "__isabstractmethod__", False),
                    f"{clase.__name__} no implementa avanzar()")
                self.assertTrue(hasattr(clase, "caja"))

    def test_toda_entidad_cumple_el_contrato_colisionable(self):
        for clase in _todas_las_subclases(Entidad):
            with self.subTest(entidad=clase.__name__):
                self.assertTrue(issubclass(clase, Colisionable))


class ObjetosDeValor(unittest.TestCase):
    """Capitulo 5: una caja no se mueve; produce otra caja."""

    def test_desplazar_no_cambia_la_original(self):
        a = Caja(3, 4)
        b = a.desplazada(dx=2)
        self.assertEqual(a, Caja(3, 4))
        self.assertEqual(b, Caja(5, 4))

    def test_dos_cajas_iguales_son_la_misma(self):
        self.assertEqual(Caja(1, 2, 3, 1), Caja(1, 2, 3, 1))


if __name__ == "__main__":
    unittest.main()
