// El arma del canon, y las mejoras que se le apilan encima.
//
// El capitulo 11 dejo escrito que un canon con disparo doble no es una subclase
// de canon: es un canon con OTRA ARMA puesta. Esto es esa frase llevada hasta
// el final.
//
// UNA MEJORA ES UN ARMA QUE ENVUELVE A OTRA. No sustituye al arma: la recubre.
// Por eso se apilan en cualquier orden y por eso cada una cambia UNA sola cosa:
//
//   TiroDoble    cambia DONDE salen las balas   -> bocas()
//   TiroRapido   cambia CUANTAS y a que ritmo   -> los dos numeros
//   Perforacion  cambia QUE bala sale           -> fabricarBala()
//
// Los dos ganchos son PUBLICOS a proposito. La primera version los escribio con
// guion bajo y el medidor de acoplamiento paso de senalar 2 puertas de atras a
// senalar 5: un decorador que llama a `this.interior._posiciones()` esta
// metiendo la mano por debajo de otro objeto. Son la COSTURA por la que se
// extiende un arma; esconderla era mentira, y ademas no funcionaba.
//
// El nombre del patron es Decorador, y no tiene capitulo propio porque es lo
// mismo que el libro lleva 27 capitulos haciendo: componer en lugar de heredar.

'use strict';

class Arma {
  constructor(balasMaximas = 1, velocidad = 3) {
    if (balasMaximas <= 0) throw new RangeError('un arma que no deja disparar no es un arma');
    this._balasMaximas = balasMaximas;
    this._velocidad = velocidad;
  }

  get balasMaximas() { return this._balasMaximas; }
  get velocidad() { return this._velocidad; }

  // Las balas de un disparo. Casi siempre una; a veces mas.
  disparar(x, y) {
    return this.bocas(x, y).map(([px, py]) => this.fabricarBala(px, py, this.velocidad));
  }

  // Los nombres de lo que lleva puesto. La vista los ensena.
  mejoras() { return []; }

  // --- los tres puntos que una mejora puede cambiar ---------------------
  bocas(x, y) { return [[x, y]]; }                       // de donde sale cada bala
  fabricarBala(x, y, velocidad) { return new Bala(x, y, velocidad); }  // que bala sale
}
Arma.nombre_ = 'basica';
Arma.simbolo = '+';

// Un arma que envuelve a otra. Por omision no cambia nada.
//
// Hereda de `Arma` ---y este libro desconfia de la herencia--- porque cumple lo
// que el capitulo 9 exige: redefine comportamiento, y un arma mejorada se puede
// usar en TODOS los sitios donde se usa un arma. Es sustituible de verdad, no
// parecida (capitulo 15).
class Mejora extends Arma {
  constructor(interior) {
    super(interior.balasMaximas, interior.velocidad);
    this.interior = interior;
  }
  mejoras() { return this.interior.mejoras().concat([this.constructor.nombre_]); }

  // Delegar hacia dentro es lo que hace que el orden no importe: la capa que
  // sabe hacer algo lo hace, y las demas se apartan.
  bocas(x, y) { return this.interior.bocas(x, y); }
  fabricarBala(x, y, velocidad) { return this.interior.fabricarBala(x, y, velocidad); }
}
Mejora.nombre_ = 'mejora';
Mejora.simbolo = '?';

// Dos balas en paralelo por cada una que hubiera.
class TiroDoble extends Mejora {
  constructor(interior) {
    super(interior);
    this._balasMaximas = interior.balasMaximas * 2;
  }
  bocas(x, y) {
    const salida = [];
    for (const [px, py] of this.interior.bocas(x, y)) {
      salida.push([px - 1, py], [px + 1, py]);
    }
    return salida;
  }
}
TiroDoble.nombre_ = 'doble';
TiroDoble.simbolo = 'D';

// Mas balas en el aire y suben mas deprisa.
class TiroRapido extends Mejora {
  constructor(interior) {
    super(interior);
    this._balasMaximas = interior.balasMaximas + 2;
    this._velocidad = interior.velocidad + 1;
  }
}
TiroRapido.nombre_ = 'rapido';
TiroRapido.simbolo = 'R';

// La bala no se para en el primero: atraviesa varios.
class Perforacion extends Mejora {
  constructor(interior, atraviesa = 3) {
    super(interior);
    if (atraviesa < 2) throw new RangeError('perforar menos de dos es no perforar');
    this.atraviesa = atraviesa;
  }
  fabricarBala(x, y, velocidad) {
    return new BalaPerforante(x, y, velocidad, this.atraviesa);
  }
}
Perforacion.nombre_ = 'perforante';
Perforacion.simbolo = 'P';

// Las tres que puede soltar una nave. En una lista y no sueltas: la fabrica
// reparte de aqui, y anadir una cuarta es anadir una linea (capitulo 14).
const MEJORAS = [TiroDoble, TiroRapido, Perforacion];
