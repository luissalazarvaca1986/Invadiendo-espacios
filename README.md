# Invadiendo Espacios — el juego, en Python

> **Estás en la rama `python`.** La rama principal, [`main`](../../tree/main), tiene el mismo
> juego en JavaScript y jugable en el navegador:
> **<https://luissalazarvaca1986.github.io/Invadiendo-espacios/>**

Código del libro **_Invadiendo Espacios. Orientación a objetos con Space Invaders, para
programadores y no programadores_**, de Luis Alfonso Salazar Vaca.

Un Space Invaders completo —jugable con teclado, con recompensas que caen y oleadas que
cambian— repartido en 23 módulos y 59 clases, con sus 46 pruebas.

**Solo biblioteca estándar.** No hay que instalar nada.

```bash
python3 -m invadiendo --humano            # jugar tú
python3 -m invadiendo --semilla 7 --ver   # verlo jugar solo, siempre igual
python3 -m unittest discover -s pruebas   # las 46 pruebas
```

---

## De qué va esto

El libro anterior de la serie preguntaba *¿estoy mirando el problema desde el sitio correcto?*.
Este hace la misma pregunta un escalón más abajo y muchas veces seguidas:

> **¿Quién debería saber esto?**

Casi todas las decisiones de diseño son esa decisión repetida. Quién guarda un dato. Quién
decide que un invasor ha muerto. Quién sabe que la formación tocó el borde. Quién sabe que esa
nave que acabas de derribar llevaba algo dentro.

Este código es la respuesta, escrita para poder discutirla: **cada clase está donde está porque
el juego la pidió**, y el libro cuenta con qué dolor llegó cada una.

---

## Cómo está repartido

```
invadiendo/
├── dominio/            LAS REGLAS. Ni un print.
│   ├── geometria.py       Caja: un objeto de valor. No se mueve, produce otra
│   ├── tipos.py           TipoInvasor, Bando, Desenlace. Nada de enteros desnudos
│   ├── entidad.py         Entidad (clase abstracta) y Colisionable (interfaz)
│   ├── habilidad.py       Escudo, Regeneración, Artillero, Zigzag, Combinada
│   ├── arma.py            Arma y las tres mejoras que la envuelven
│   ├── disparo.py         Proyectil → Bala → BalaPerforante · Bomba
│   ├── invasor.py         Lo que sabe, lo que sabe hacer y lo que no deja tocar
│   ├── canon.py           Tiene un arma. No hereda de ella
│   ├── bunker.py          El tercer portador de habilidades
│   ├── ovni.py            NO es un invasor, aunque lo parezca
│   ├── recompensa.py      Cae, y no sabe qué transporta
│   ├── formacion.py       Un objeto, no una lista: sabe lo que sus miembros no
│   └── partida.py         Orquesta. Y ve a los dos, por eso arbitra los impactos
│
├── estrategias/
│   └── disparo.py         Strategy: AlAzar, ALaColumna, EnRafaga
│
├── patrones/
│   ├── fabrica.py         Factory: «dame la oleada 7». Y la tabla de dificultad
│   ├── eventos.py         Observer: quien muere no sabe quién le llora
│   ├── repositorio.py     Repository: EnArchivo y EnMemoria
│   ├── reloj.py           El Singleton escrito **para criticarlo**, y el que sí uso
│   └── entrada.py         Adapter: teclado, mando y táctil por la misma puerta
│
├── control/
│   ├── jugador.py         Un contrato de un método: Humano y Automata
│   └── bucle.py           Traduce órdenes y hace girar el turno. No dibuja
│
├── vista/
│   └── consola.py         VistaConsola y VistaMuda. Piden caja y símbolo
│
└── __main__.py         LA RAÍZ DE COMPOSICIÓN: el único que conoce a todos
```

**Lee `__main__.py` primero.** Es el único sitio del programa que sabe que este juego usa la
vista de consola y el repositorio en archivo. Que ese conocimiento esté concentrado ahí —y que
nadie dependa de él— es lo que permite que el resto no conozca a nadie.

---

## Los cinco principios, y dónde mirarlos

No están explicados aquí: están **aplicados**, y cada uno tiene su sitio.

| Principio | Dónde se ve | Qué mirar |
| --- | --- | --- |
| **Responsabilidad única** | `dominio/partida.py` | Y lo que **ya no** está en ella: la estrategia, la fábrica, los sucesos y el repositorio salieron de aquí, cada uno empujado por un dolor concreto |
| **Abierto/cerrado** | `dominio/tipos.py` | Una línea por tipo de invasor. La primera versión repartía sus datos en cuatro sitios y añadir uno costaba ocho |
| **Sustitución de Liskov** | `dominio/habilidad.py:29` | La **poscondición escrita en el contrato**: la sucesión de respuestas tiene que terminar dando `False`. Una habilidad que absorba siempre cumple la firma y rompe el juego |
| **Segregación de interfaces** | `dominio/entidad.py` | `Colisionable` pide **una** cosa y está separado de `Entidad` a propósito: hay cosas que ocupan sitio sin vivir, y entidades que no chocan con nada |
| **Inversión de dependencias** | `dominio/partida.py`, constructor | La partida recibe fábrica, estrategia, sucesos y arma. No fabrica ninguna. El azar también entra por ahí, y sin eso la mitad de las cifras del libro no existirían |

### Y una guardia que sí tiene dientes

`pruebas/test_contratos.py` no solo comprueba que todas las habilidades cumplen la
poscondición: comprueba además que **la comprobación distingue**, con un contraejemplo que no
cede y un escudo que sí.

El contraejemplo **no hereda de `Habilidad`**, y el motivo es el hallazgo: al escribirlo
heredando, la guardia lo cazó sola —recorre `__subclasses__()`— y dejó la suite en rojo. Un
contraejemplo no puede vivir dentro de la jerarquía que sirve para vigilar.

---

## El patrón que está aquí para desaconsejarse

`patrones/reloj.py` tiene `RelojSingleton` escrito, tal cual, **y no se usa**.

Está porque hay que saber leerlo, y porque el argumento del libro necesita el patrón delante:
de «debe haber un solo reloj» **no se deduce** «la clase debe impedir que haya dos». Se deduce
que alguien tiene que crear uno solo y repartirlo, y ese alguien ya existe: la raíz de
composición.

Lo que se usa es `Reloj`, que se recibe por el constructor, y `RelojFalso`, que hace avanzar el
tiempo cuando tú lo dices. Con el singleton, el capítulo 32 no habría podido cronometrar dos
versiones del juego: las dos compartían reloj.

Y deja su huella medible: de los **dos** accesos a un atributo privado ajeno que hay en todo el
juego, uno está en esa clase. No se ha arreglado. Está medido y señalado.

---

## Las mejoras se apilan, y el orden no importa

Una mejora es **un arma que envuelve a otra** y le cambia una sola cosa:

| Mejora | Qué cambia | Gancho |
| --- | --- | --- |
| `TiroDoble` | Dónde salen las balas | `bocas()` |
| `TiroRapido` | Cuántas caben y a qué ritmo | los dos números |
| `Perforacion` | Qué clase de bala sale | `fabricar_bala()` |

Por eso `TiroDoble(Perforacion(Arma()))` y `Perforacion(TiroDoble(Arma()))` disparan lo mismo:
dos balas perforantes. No es casualidad, es que ninguna sabe nada de las otras — y hay una
prueba que lo exige, porque una promesa que no se comprueba es un deseo.

Los dos ganchos son **públicos a propósito**. La primera versión los escribió con guion bajo y
el medidor de acoplamiento pasó de señalar 2 puertas de atrás a señalar 5: un gancho de
extensión no es un detalle interno, es la costura por la que se extiende la clase.

---

## Dos defectos que encontró ejecutarlo, y ninguna lectura

Están en el código, comentados donde ocurrieron:

1. **Mil veinticuatro balas por tecla.** `TiroDoble` *duplica* las balas de un disparo. Apilar
   diez sale a 2¹⁰. No hubo error ni excepción: solo un juego que dejó de responder. Se arregla
   en `canon.py`, y la regla es de juego y de diseño a la vez: *la misma mejora no se apila dos
   veces*.

2. **Siete balas en el aire con un arma de seis.** Se preguntaba «¿queda hueco?» *antes* de
   saber cuántas balas iban a salir. Con cinco en vuelo y seis permitidas, la comprobación pasa
   y entran dos. Lo cazó un invariante vigilado turno a turno, en el turno 759. Se arregla
   contando primero: **la ráfaga entra entera o no entra**.

---

## Reproducir las cifras del libro

Los medidores no están en esta rama: viven junto al libro, en
[`Escritor-Latex`](https://github.com/luissalazarvaca1986/Escritor-Latex), bajo
`libros/space-invaders/tex/fuentes/`. Ejecutan **sobre este código**.

Si alguna cifra no te sale, hay tres explicaciones por orden de probabilidad: los tiempos
dependen de tu máquina; la memoria debería salirte igual a la tercera cifra, porque es un pico
y no depende del recolector; y **los recuentos de código y de sitios tienen que salirte
idénticos**. Si uno de esos no coincide, el error es mío y me interesa mucho más que a ti.

---

## Licencia

Código bajo licencia MIT — úsalo, cámbialo, dalo en clase. El texto del libro es del autor.
