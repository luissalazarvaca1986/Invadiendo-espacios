# Invadiendo Espacios — código de acompañamiento

> **El invasor eres tú.** La invasión es la que ejecutas al llevar tus necesidades al mundo
> digital para que el computador se someta a ellas.

Código del libro **_Invadiendo Espacios. Orientación a objetos con base en el análisis del juego
clásico de arcade «Space Invaders», para programadores y no programadores_**, de Luis Alfonso
Salazar Vaca.

Un Space Invaders repartido en objetos, jugable en el navegador, con **los principios de diseño
anotándose solos mientras juegas**.

**▶ Ábrelo aquí: <https://luissalazarvaca1986.github.io/Invadiendo-espacios/>**

No hay que instalar nada. No hay dependencias, ni compilación, ni servidor: son dos archivos
HTML, una hoja de estilo y veinticinco de JavaScript. También funciona abriendo `index.html`
directamente desde el disco.

> **Dos ramas, dos lenguajes.** Esta es `main`, en JavaScript.
> [`python`](../../tree/python) tiene el mismo diseño en Python, con sus 46 pruebas.

---

## De qué va esto

El libro anterior de la serie preguntaba *¿estoy mirando el problema desde el sitio correcto?*.
Este hace la misma pregunta un escalón más abajo y muchas veces seguidas:

> **¿Quién debería saber esto?**

Quién guarda un dato. Quién decide que un invasor ha muerto. Quién sabe que la formación tocó el
borde. Quién sabe que esa nave que acabas de derribar llevaba algo dentro.

El problema de enseñar esto es que **un mal diseño funciona perfectamente**. En el libro anterior,
un algoritmo mal hecho perdía la partida y se veía. Aquí no: el juego se juega igual, y el daño
no aparece hasta el primer cambio.

De ahí esta página. **No puedes ver un buen reparto mirando la pantalla, así que la pantalla te
lo dice.**

---

## Las dos páginas

### 1 · [Jugar](index.html) — `index.html`

Tablero en ASCII, jugable con **teclado** (<kbd>←</kbd> <kbd>→</kbd> mover, <kbd>espacio</kbd>
disparar) o con los botones en un móvil. Derriba las naves que llevan algo dentro: sueltan una
mejora que cae despacio, y si pasas por debajo te la pones encima de la que ya tuvieras.

Y al lado, **el registro de principios**: cada cosa que ocurre en la pantalla, anotada con el
principio que la explica y los objetos concretos a los que se le aplicó.

```
00164  Composición · cap. 11   (TiroDoble soltado por la nave abatida)
       La nave sabía QUÉ llevaba y no sabe soltarlo: soltarlo es de quien ve el tablero
00171  Decorador · cap. 29     (TiroDoble envuelve al Arma → Cañón)
       Puestas: doble. Se apilan, y el orden no importa
00171  Abierto/cerrado · cap. 14  (Arma extendida sin abrir el Cañón)
       El cañón no sabe cuántas mejoras existen: sabe ponerse la que le den
00203  Sustitución de Liskov · cap. 15  (un Escudo cedió una carga)
       La poscondición se cumple: la sucesión de respuestas termina dando falso
```

Dos perillas que no son de adorno:

- **La semilla.** Cámbiala y vuelve a jugar: con la misma semilla, la misma partida hasta la
  última bomba. Entra por el constructor de `Partida`, y si la partida se fabricara su propio
  azar no habría nada que comprobar en todo el libro.
- **La oleada de inicio.** Salta a la 8 sin jugar siete. Eso es lo que compró la fábrica del
  capítulo 20 — y no fue el diseño: fue que el bucle de afinar pasara de varios segundos a
  instantáneo.

### 2 · [Los 23 conceptos](principios.html) — `principios.html`

Los diez conceptos, los cinco principios y los ocho patrones, cada uno **en una frase** y con el
sitio del juego donde se le ve funcionando. Porque un concepto que no se puede señalar con el
dedo todavía no se ha entendido.

---

## El panel no está dentro del juego, y eso es el contenido

`js/instrumentos/principios.js` es un **instrumento**, no una parte del juego. La partida no sabe
que existe:

- **Lo que puede, lo escucha.** Se *suscribe* a `Sucesos`, el mismo publicador al que se
  suscribiría un marcador o un reproductor de sonido. Que un panel entero se enganche sin tocar
  una línea del juego **es el capítulo 22 funcionando delante de ti**.
- **Lo que no se publica, lo mira.** Que el bucle sea polimórfico, que un escudo acabe de ceder
  una carga: eso no le hace falta a nadie *del juego*, así que el instrumento lo observa
  comparando el estado con el del turno anterior. Mirar no es participar.

Si este archivo obligara a cambiar `partida.js`, el instrumento estaría mal hecho: sería una
responsabilidad más de una clase que ya tiene cinco.

> **Un aviso que salió de escribirlo.** La primera versión anotaba el polimorfismo cada vez que
> cambiaba el conjunto de clases vivas — o sea, cada vez que nacía o moría una bomba. Cincuenta
> líneas de polimorfismo por cada una de todo lo demás. **Un registro que lo cuenta todo no
> cuenta nada**, y ahora se anota cuando entra una clase que no se había visto.

---

## El Singleton que no está

Hay **un** cañón. Busca la clase que lo impida: no existe.

Hay uno porque la raíz de composición crea uno, y de «debe haber uno» **no se deduce** «la clase
debe prohibir dos» — se deduce que alguien tiene que crear uno solo y repartirlo.

El único singleton del juego es `RelojSingleton`, en `js/patrones/reloj.js`, **conservado para
criticarlo**: es el único patrón que este libro incluye para desaconsejarlo. Y deja su huella
medible: de los dos accesos a un atributo privado ajeno que hay en todo el juego, uno está ahí.
No se ha arreglado. Está medido y señalado.

---

## Cómo está organizado

```
index.html              jugar, con el registro de principios al lado
principios.html         el temario, y dónde mirar cada cosa
css/estilo.css          estética de terminal, sin dependencias

js/dominio/             LAS REGLAS. Ni un dibujo.
  geometria.js            Caja: objeto de valor. No se mueve, produce otra
  tipos.js                TipoInvasor, Bando, Desenlace. Nada de enteros desnudos
  entidad.js              Entidad (abstracta) y Colisionable (interfaz)
  habilidad.js            Escudo, Regeneración, Artillero, Zigzag, Combinada
  arma.js                 Arma y las tres mejoras que la envuelven
  disparo.js              Proyectil → Bala → BalaPerforante · Bomba
  invasor.js  canon.js  bunker.js  ovni.js  recompensa.js
  formacion.js            Un objeto, no una lista: sabe lo que sus miembros no
  partida.js              Orquesta. Y ve a los dos, por eso arbitra los impactos

js/estrategias/disparo.js  Strategy: AlAzar, ALaColumna, EnRafaga
js/patrones/
  fabrica.js              Factory, y la tabla de dificultad
  eventos.js              Observer
  repositorio.js          Repository: EnMemoria y EnNavegador
  reloj.js                El Singleton escrito para criticarlo, y el que sí se usa
  entrada.js              Adapter: teclado y táctil por la misma puerta
  azar.js                 El generador determinista, inyectado
js/control/               Jugador (Humano, Automata) y el bucle
js/vista/consola.js       Pide caja y símbolo. No sabe qué dibuja
js/instrumentos/          El catálogo y el registro de principios ← NO son el juego
js/ui-*.js                La página
```

Todo es JavaScript clásico —sin módulos, sin `import`— a propósito: así la página funciona igual
servida por GitHub Pages y abierta desde el disco con doble clic.

---

## El diseño sobrevive al cambio de lenguaje

Es la hipótesis que el primer libro dejó enunciada y que el apéndice B demuestra en Java. Esta
rama la demuestra otra vez, en un lenguaje más distinto todavía.

Las clases **se llaman igual y hacen lo mismo**. Y las propiedades que el libro exige se cumplen
aquí sin tocarlas:

| Lo que el libro exige | Aquí |
| --- | --- |
| La misma semilla da la misma partida | ✓ comprobado |
| `TiroDoble(Perforacion(Arma()))` y `Perforacion(TiroDoble(Arma()))` disparan lo mismo | ✓ dos balas perforantes, y el mismo tope |
| Toda habilidad termina cediendo (poscondición del cap. 15) | ✓ y el contraejemplo sigue siendo cazado |
| La misma mejora no se apila dos veces | ✓ las 1 024 balas por tecla no ocurren |

Lo que **no** viaja: las cifras. El generador de números aleatorios es otro, así que las partidas
no son las mismas que en Python y las medias no coinciden. Se dice en lugar de disimularlo.

---

## La interfaz es pobre a propósito

Una letra por invasor, una barra por bala. Sin sprites, sin animación, sin color más allá de
distinguir una cosa de otra.

No es una carencia: es la decisión. Este libro trata de **quién sabe qué** dentro de un programa,
y todo lo que apareciera en pantalla sin servir a esa pregunta competiría con ella — en el tiempo
de quien lo escribe y en la página de quien lo lee.

**De la interfaz visual se ocupa el cuarto libro de la serie.** Este llega hasta la frontera y la
deja trazada: mira `js/vista/consola.js` y pregúntate qué haría falta para animar una explosión
durante ocho fotogramas. La vista tendría que recordar en qué fotograma va — y en cuanto una
vista recuerda algo, hay que volver a hacerse la pregunta del libro sobre ella.

---

## Si encuentras un fallo

El juego tiene invariantes declarados y comprobables: nunca más de tres bombas a la vez, nunca
más balas de las que permite el arma, nada vivo fuera del tablero, la puntuación nunca baja. Si
ves uno roto, es un fallo de verdad —no una opinión— y me interesa. Abre una *issue* con la
semilla: con ella la partida se repite entera.

---

## Licencia

Código bajo licencia MIT — úsalo, cámbialo, dalo en clase. El texto del libro es del autor.

---

## Marcas y propiedad intelectual

Space Invaders se usa aquí como **referencia cultural, histórica y caso de estudio educativo**.
Space Invaders y las marcas, nombres, personajes, diseños, elementos gráficos y demás activos
asociados al videojuego original pertenecen a sus respectivos titulares. Este proyecto **no está
afiliado, patrocinado, autorizado ni respaldado por TAITO Corporation** ni por los titulares de
los derechos de Space Invaders.

El juego de este repositorio es una **implementación original creada con fines educativos**: no
reproduce el código fuente, los sprites, los recursos gráficos, los sonidos ni la música del
videojuego original. La mención de nombres comerciales o marcas registradas no implica propiedad
sobre dichas marcas ni relación comercial con sus titulares.

---

*Viene de [Pensando fuera de la caja](https://github.com/luissalazarvaca1986/Pensando-fuera-de-la-caja),
donde el problema era estático: un estado, una decisión, un turno.*
