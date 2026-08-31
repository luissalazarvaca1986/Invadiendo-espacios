// Adapter: hablar con lo que no se diseno para ti.
//
// Capitulo 23. Un teclado da letras; un mando da codigos de boton; una pantalla
// tactil da coordenadas. Si el juego los conoce a los tres, cada aparato nuevo
// lo abre ---y ademas vuelven los `isinstance` que el capitulo 10 midio a cero,
// preguntando por tipos del lenguaje en lugar de por cosas del juego---.
//
// Primero se declara EL IDIOMA DEL JUEGO, que son cinco palabras. Despues, un
// traductor por aparato. Cada uno sabe de lo suyo y de nada mas: ninguno sabe
// que es un invasor.

'use strict';

// El unico idioma que el juego entiende.
const Orden = Object.freeze({
  IZQUIERDA: 'IZQUIERDA',
  DERECHA: 'DERECHA',
  DISPARAR: 'DISPARAR',
  SALIR: 'SALIR',
  NADA: 'NADA',
});

// Un adaptador TRADUCE. No decide, no arregla, no recuerda. El de este juego
// cumple las tres: un diccionario y una busqueda.
class AdaptadorTeclado {
  traducir(tecla) { return AdaptadorTeclado.MAPA[String(tecla).toLowerCase()] || Orden.NADA; }
}
AdaptadorTeclado.MAPA = {
  'a': Orden.IZQUIERDA, 'arrowleft': Orden.IZQUIERDA,
  'd': Orden.DERECHA,   'arrowright': Orden.DERECHA,
  ' ': Orden.DISPARAR,  'spacebar': Orden.DISPARAR,
  'q': Orden.SALIR,     'escape': Orden.SALIR,
};

class AdaptadorTactil {
  constructor(anchoTablero) { this.ancho = anchoTablero; }
  traducir(toque) {
    if (toque.disparo) return Orden.DISPARAR;
    return toque.x < this.ancho / 2 ? Orden.IZQUIERDA : Orden.DERECHA;
  }
}

// Leer teclas y traducir teclas son DOS OFICIOS.
//
// Un adaptador traduce y se prueba con una cadena de texto. Una fuente lee y se
// prueba con un aparato de verdad. Separarlas no es purismo: es lo que permite
// probar al jugador humano sin un teclado delante.
class FuenteDeTeclas {
  teclas() { throw new TypeError('una fuente de teclas tiene que saber leer'); }
}

// El doble de prueba: las teclas que uno quiera, en el orden que quiera.
class TecladoGuardado extends FuenteDeTeclas {
  constructor(...tandas) { super(); this._tandas = tandas; }
  teclas() { return this._tandas.length ? this._tandas.shift() : []; }
}

// El aparato de verdad. En el navegador no hay «dos buzones» como en un
// terminal, pero si el mismo problema de fondo: lo que se pulsa entre dos
// turnos no se puede perder, asi que se acumula y el turno lo vacia.
class TecladoNavegador extends FuenteDeTeclas {
  constructor(elemento) {
    super();
    this._pendientes = [];
    this._mantenidas = new Set();
    // Lo ultimo que se tradujo, para que un instrumento pueda mirarlo. La
    // fuente no se lo cuenta a nadie: lo deja a la vista.
    this.ultimaTraducida = null;
    elemento.addEventListener('keydown', e => {
      const k = e.key.toLowerCase();
      if (TecladoNavegador.NUESTRAS.has(k)) e.preventDefault();
      this._pendientes.push(e.key);
      this._mantenidas.add(k);
      const orden = new AdaptadorTeclado().traducir(e.key);
      if (orden !== Orden.NADA) this.ultimaTraducida = { tecla: e.key, orden };
    });
    elemento.addEventListener('keyup', e => this._mantenidas.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this._mantenidas.clear());
  }

  // Lo pulsado desde el turno anterior, mas lo que sigue apretado: moverse
  // manteniendo la tecla tiene que funcionar, y una pulsacion suelta no se
  // puede perder.
  teclas() {
    const sueltas = this._pendientes;
    this._pendientes = [];
    const mantenidas = [...this._mantenidas].filter(k => k === 'a' || k === 'd'
      || k === 'arrowleft' || k === 'arrowright');
    return sueltas.concat(mantenidas);
  }
}
TecladoNavegador.NUESTRAS = new Set([' ', 'a', 'd', 'q', 'arrowleft', 'arrowright']);
