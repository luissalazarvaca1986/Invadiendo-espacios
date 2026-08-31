// Reloj del juego. Y la discusion del Singleton.
//
// Capitulo 25. Aqui esta el patron escrito, porque hay que saber leerlo, y al
// lado la razon por la que EN ESTE JUEGO NO SE USA.
//
// El razonamiento que lleva al patron es impecable hasta la ultima frase:
// «solo debe haber un reloj; si cualquiera puede crear uno, alguien creara dos;
// si hay dos, el juego medira el tiempo de dos maneras; LUEGO hay que impedir
// que se pueda crear mas de uno». Las tres primeras son ciertas. La cuarta no
// se sigue: de «debe haber uno» se deduce que ALGUIEN TIENE QUE CREAR UNO SOLO
// Y REPARTIRLO, y ese alguien ya existe: la raiz de composicion.

'use strict';

// El patron, tal cual. Se conserva porque el libro lo comenta.
//
// Fijate en la linea marcada: la clase metiendole mano a su propia instancia
// por una via que no es `this`. De los DOS accesos a un privado ajeno que hay
// en todo el juego, uno esta aqui ---en el unico patron que el libro
// desaconseja---. No se ha arreglado: se deja medido y senalado.
class RelojSingleton {
  constructor() {
    if (RelojSingleton._instancia) return RelojSingleton._instancia;
    RelojSingleton._instancia = this;
    RelojSingleton._instancia._inicio = performance.now();   // <-- la linea
  }
  transcurrido() { return (performance.now() - this._inicio) / 1000; }
}
RelojSingleton._instancia = null;

// El que se usa. Uno por partida, recibido por el constructor.
class Reloj {
  constructor(fuente = () => performance.now() / 1000) {
    this._fuente = fuente;
    this._inicio = fuente();
  }
  transcurrido() { return this._fuente() - this._inicio; }
}

// Doble de prueba: el tiempo avanza cuando yo lo digo. Con el singleton no hay
// por donde: para comprobar que hace el juego despues de dos horas habria que
// esperar dos horas.
class RelojFalso {
  constructor() { this.ahora = 0; }
  fuente() { return this.ahora; }
  avanzar(segundos) { this.ahora += segundos; }
}
