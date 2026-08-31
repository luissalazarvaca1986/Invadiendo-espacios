// El catalogo: que es cada cosa, en una frase, y DONDE MIRARLA en el juego.
//
// No explica los conceptos —para eso esta el libro—: dice donde se ven
// funcionando, para que el panel de la derecha se pueda leer.

'use strict';

const CATALOGO = [
  // — los diez conceptos ———————————————-
  { clave: 'clases', grupo: 'concepto', cap: 3, nombre: 'Clases y objetos',
    corta: 'La clase es el molde; el objeto, la pieza ya existiendo.',
    donde: 'En la pantalla hay 55 invasores y UNA sola clase `Invasor`. Cuando el de la esquina muere, siguen habiendo 54 objetos y la misma clase.' },

  { clave: 'atributos', grupo: 'concepto', cap: 4, nombre: 'Atributos',
    corta: 'Un dato que el objeto guarda porque le pertenece y no se puede deducir.',
    donde: 'El invasor guarda tipo, fila, columna, resistencia y habilidad. NO guarda cuántos puntos vale —se deduce del tipo— ni si es el más bajo de su columna —eso lo responde la formación recorriendo—.' },

  { clave: 'metodos', grupo: 'concepto', cap: 5, nombre: 'Métodos',
    corta: 'Algo que un objeto sabe hacer consigo mismo. Se le pide; no se le hace.',
    donde: 'Mueve el cañón: no se le escribe la posición, se le pide `mover(dx)`. Él comprueba que no se sale del tablero.' },

  { clave: 'constructores', grupo: 'concepto', cap: 6, nombre: 'Constructores',
    corta: 'El contrato de entrada: dice qué hace falta para existir, y rechaza lo que no cumpla.',
    donde: 'Un invasor no puede nacer en la fila −3, una formación no puede estar vacía y un cañón no nace con cero vidas. Se comprueba una vez, al nacer, y a partir de ahí ningún método vuelve a preguntar.' },

  { clave: 'encapsulamiento', grupo: 'concepto', cap: 7, nombre: 'Encapsulamiento',
    corta: 'Qué parte de un objeto es asunto de los demás y qué parte es solo suya.',
    donde: 'Nadie le baja las vidas al cañón: se le dice que ha recibido un impacto y él decide, porque puede llevar escudo. Es la diferencia entre ordenar el resultado y ordenar el suceso.' },

  { clave: 'abstraccion', grupo: 'concepto', cap: 8, nombre: 'Abstracción',
    corta: 'Conservar lo que decide y descartar lo demás.',
    donde: '`Entidad` pide cuatro cosas: ocupar un sitio, seguir vivo, avanzar y saber con qué letra se pinta. Con eso el bucle gobierna invasores, balas, bombas, búnkeres, recompensas, el OVNI y el cañón sin preguntarle a ninguno qué es.' },

  { clave: 'herencia', grupo: 'concepto', cap: 9, nombre: 'Herencia',
    corta: 'No es declarar parecido: es declarar que se puede SUSTITUIR.',
    donde: 'El OVNI **no** hereda de Invasor aunque se le parezca: no está en la formación, no tiene columna, no baja al tocar el borde y no cuenta para despejar la oleada. Los tres tipos de invasor tampoco son subclases —son un valor—.' },

  { clave: 'polimorfismo', grupo: 'concepto', cap: 10, nombre: 'Polimorfismo',
    corta: 'Una misma orden, comportamientos distintos, y quien la da no sabe a quién se la da.',
    donde: 'El bucle dice `avanzar()` y lo obedecen seis clases de cosa, cada una a su manera. Busca los nombres de esas clases en el bucle: no están.' },

  { clave: 'composicion', grupo: 'concepto', cap: 11, nombre: 'Composición',
    corta: 'Las capacidades se MONTAN al crear el objeto, no se declaran en la jerarquía.',
    donde: 'Un invasor con escudo no es un tipo nuevo de invasor: es un invasor con un escudo dentro. La misma pieza sirve al invasor, al cañón y al búnker. Con herencia harían falta 256 clases; con composición, 10.' },

  { clave: 'interfaces', grupo: 'concepto', cap: 12, nombre: 'Interfaces y clases abstractas',
    corta: 'La interfaz dice qué se promete; la clase abstracta trae además trabajo hecho.',
    donde: '`Colisionable` pide una sola cosa y no trae código. `Habilidad` trae `alAvanzar()` ya escrito sin hacer nada, y solo la regeneración lo redefine: eso es «traer trabajo hecho».' },

  // — los cinco principios ——————————————--
  { clave: 'srp', grupo: 'principio', cap: 13, nombre: 'Responsabilidad única',
    corta: 'Una clase debe tener UNA sola razón para cambiar. Y una razón no es una función: es alguien que pediría el cambio.',
    donde: 'Mira lo que YA NO está en `Partida`: la estrategia de disparo, la fábrica de oleadas, el publicador de sucesos y el repositorio salieron de ella, cada uno empujado por un dolor concreto. Lo que se quedó es hacer correr el tiempo, que es lo que la justifica.' },

  { clave: 'ocp', grupo: 'principio', cap: 14, nombre: 'Abierto/cerrado',
    corta: 'Abierta a la extensión, cerrada a la modificación. Se comprueba con un diff.',
    donde: 'Una cuarta forma de disparar, una habilidad nueva o una entidad nueva: los tres se añaden escribiendo una clase y **sin abrir ningún archivo que ya funcionara**. La bala perforante es el caso más claro: no añadió un solo `if` en ninguna otra parte.' },

  { clave: 'lsp', grupo: 'principio', cap: 15, nombre: 'Sustitución de Liskov',
    corta: 'El hijo debe poder ocupar el sitio del padre sin que nadie se entere. Pide menos, promete más; nunca al revés.',
    donde: 'Es el único que el lenguaje no puede comprobar. `Habilidad` promete una cosa que la firma no expresa: **la sucesión de respuestas tiene que terminar dando falso**. Una habilidad que absorba siempre cumple la firma y hace que la oleada no se despeje nunca. Míralo cada vez que un escudo cede su última carga.' },

  { clave: 'isp', grupo: 'principio', cap: 16, nombre: 'Segregación de interfaces',
    corta: 'Nadie debe verse obligado a depender de métodos que no usa.',
    donde: '`Colisionable` está separado de `Entidad` a propósito: una habilidad avanza y no ocupa sitio; el publicador de sucesos ni avanza ni ocupa sitio. Si todo eso fuera una entidad, la mitad tendría métodos vacíos.' },

  { clave: 'dip', grupo: 'principio', cap: 17, nombre: 'Inversión de dependencias',
    corta: 'Lo importante no depende de lo accesorio: los dos dependen de un contrato, y el contrato es de lo importante.',
    donde: 'La partida recibe fábrica, estrategia, sucesos, arma **y el azar**. No fabrica ninguna. Cambia la estrategia de disparo en marcha, ahí arriba: la partida no se entera y no se abre.' },

  // — los ocho patrones ————————————————
  { clave: 'factory', grupo: 'patron', cap: 20, nombre: 'Factory',
    corta: 'Un objeto cuyo único oficio es construir otros. Quien la usa pide lo que quiere y no sabe cómo se compone.',
    donde: 'Salta a la oleada 7 ahí arriba **sin jugar seis**. Eso es lo que compró la fábrica: no el diseño, sino que el bucle de afinar pasara de varios segundos a instantáneo.' },

  { clave: 'strategy', grupo: 'patron', cap: 21, nombre: 'Strategy',
    corta: 'Un objeto que encapsula una manera de hacer algo, sustituible sin tocar a quien la usa.',
    donde: 'Las tres formas de disparar de la invasión. Y fíjate en que la ráfaga **se lleva su estado consigo**: antes `_restantes` y `_elegido` eran atributos de la partida, usados por una sola rama de un condicional.' },

  { clave: 'observer', grupo: 'patron', cap: 22, nombre: 'Observer',
    corta: 'Quien publica no sabe quién escucha, ni cuántos, ni si hay alguno.',
    donde: 'Todo el panel de la derecha está escuchando por aquí. **El juego no sabe que este panel existe**: se suscribió desde fuera, como se suscribiría un marcador o un reproductor de sonido.' },

  { clave: 'adapter', grupo: 'patron', cap: 23, nombre: 'Adapter',
    corta: 'Traduce lo que habla una pieza ajena al idioma que entiende la tuya. Traduce; no decide, no arregla, no recuerda.',
    donde: 'El juego entiende cinco palabras: IZQUIERDA, DERECHA, DISPARAR, SALIR, NADA. No sabe que existe un teclado. Y el autómata es un cuarto adaptador que no lo parece: traduce «lo que decidiría un jugador» al mismo idioma.' },

  { clave: 'repository', grupo: 'patron', cap: 24, nombre: 'Repository',
    corta: 'Un contrato para guardar y recuperar, escrito con el vocabulario del problema y no con el del almacén.',
    donde: 'Dice `anotar` y `mejores`, no `escribir` ni `leerJson`. Aquí guarda en el navegador; en la versión de escritorio, en un archivo; en las mediciones, en memoria, para que 500 partidas no ensucien el disco.' },

  { clave: 'singleton', grupo: 'patron', cap: 25, nombre: 'Singleton',
    corta: 'Una clase que impide que exista más de un objeto suyo. **El único patrón que este libro incluye para desaconsejarlo.**',
    donde: 'Hay UN cañón, y no porque la clase lo impida: porque la raíz de composición crea uno. De «debe haber uno» no se deduce «la clase debe prohibir dos». El único singleton del juego es `RelojSingleton`, conservado para criticarlo —y deja su huella: uno de los dos accesos a un privado ajeno de todo el juego está ahí—.' },

  { clave: 'inyeccion', grupo: 'patron', cap: 26, nombre: 'Inyección de dependencias',
    corta: 'Un objeto recibe las piezas que necesita en lugar de fabricarlas. Es una técnica, no el principio de inversión.',
    donde: 'La semilla. Cámbiala y vuelve a jugar: con la misma semilla, la misma partida hasta la última bomba. Si la partida se fabricara su propio azar, no habría nada que comprobar.' },

  { clave: 'mvc', grupo: 'patron', cap: 27, nombre: 'Modelo, vista y control',
    corta: 'El modelo es lo que el programa es; la vista lo muestra y no decide; el control traduce lo que llega de fuera.',
    donde: 'La vista pide **caja y símbolo**, nada más, y no sabe qué dibuja. Cuando se añadieron las recompensas no hubo que tocarla: una recompensa sabe dar las dos cosas.' },

  // El noveno, y NO cuenta entre las 23 definiciones del libro: no tiene
  // capitulo propio a proposito, porque es lo mismo que el libro lleva
  // veintisiete capitulos haciendo ---componer en lugar de heredar--- con la
  // vuelta de tuerca de que lo compuesto es del mismo tipo que la pieza.
  { clave: 'decorador', grupo: 'patron', cap: 29, nombre: 'Decorador', extra: true,
    corta: 'Una mejora es un arma que ENVUELVE a otra y le cambia una sola cosa.',
    donde: 'Recoge dos recompensas distintas y mira el arma: se apilan, y **el orden no importa**. No es casualidad: cada capa delega hacia dentro lo que no cambia, así que ninguna sabe nada de las otras.' },
];

const POR_CLAVE = Object.fromEntries(CATALOGO.map(c => [c.clave, c]));
