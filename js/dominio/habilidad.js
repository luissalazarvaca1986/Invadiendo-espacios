// Habilidades: algo que una entidad TIENE, no algo que ES.
//
// Capitulo 11, y es el corazon del argumento contra la herencia para variar
// comportamiento. Con subclases harian falta `InvasorConEscudo`,
// `InvasorRapido`, `InvasorConEscudoYRapido`... Componiendolas, unas pocas
// habilidades sirven a los tres bandos: agresor, defensor y obstaculo.
//
// Y son tambien lo que hace que una oleada no se parezca a la anterior
// (capitulo 30): la fabrica reparte habilidades distintas segun el numero de
// oleada, y ni el invasor ni la partida se enteran.

'use strict';

class Habilidad {
  constructor() {
    if (new.target === Habilidad) {
      throw new TypeError('Habilidad es abstracta: se compone, no se instancia');
    }
  }

  // ¿Se come este impacto? true = el portador no lo sufre.
  //
  // POSCONDICION: la sucesion de respuestas a llamadas sucesivas debe terminar
  // dando false. Una habilidad que absorba siempre convierte a su portador en
  // indestructible y hace que la oleada no se despeje nunca.
  //
  // No es un capricho: es la clausula que faltaba y que dejaba pasar una
  // implementacion que cumplia la firma y rompia el juego. Capitulo 15. La
  // firma no la puede expresar, asi que la vigila una prueba.
  absorbeImpacto(portador) {
    throw new TypeError(`${this.constructor.name} no implementa absorbeImpacto()`);
  }

  // Oportunidad de hacer algo cada turno. Por omision, nada.
  //
  // Viene implementado ---y no vacio en cada hija--- porque casi ninguna lo
  // necesita: eso es «traer trabajo hecho», y es el motivo de que Habilidad sea
  // una clase abstracta y no una interfaz (capitulo 12).
  alAvanzar(portador, mundo) { }
}
Habilidad.nombre_ = 'ninguna';

class SinHabilidad extends Habilidad {
  absorbeImpacto(portador) { return false; }
}
SinHabilidad.nombre_ = 'ninguna';

// Aguanta un numero de impactos y se gasta. Que se gaste ES la poscondicion.
class Escudo extends Habilidad {
  constructor(cargas = 1) { super(); this.cargas = cargas; }
  absorbeImpacto(portador) {
    if (this.cargas > 0) { this.cargas -= 1; return true; }
    return false;
  }
}
Escudo.nombre_ = 'escudo';

// Recupera una carga cada tantos turnos. La usan los bunkeres... y tambien los
// invasores desde la oleada 8, sin escribir una linea nueva: le vale cualquier
// portador que sepa repararse. Eso es el capitulo 12 funcionando.
class Regeneracion extends Habilidad {
  constructor(cada = 120) { super(); this.cada = cada; this._cuenta = 0; }
  absorbeImpacto(portador) { return false; }
  alAvanzar(portador, mundo) {
    this._cuenta += 1;
    if (this._cuenta >= this.cada) { this._cuenta = 0; portador.reparar(); }
  }
}
Regeneracion.nombre_ = 'regeneracion';

// Dispara por su cuenta, ademas de lo que decida la estrategia.
//
// La estrategia del capitulo 21 elige UN tirador por turno para toda la
// formacion. Un artillero no espera su turno.
class Artillero extends Habilidad {
  constructor(cada = 25) {
    super();
    if (cada <= 0) throw new RangeError('disparar cada cero turnos es disparar siempre');
    this.cada = cada; this._cuenta = 0;
  }
  absorbeImpacto(portador) { return false; }
  alAvanzar(portador, mundo) {
    this._cuenta += 1;
    if (this._cuenta < this.cada) return;
    this._cuenta = 0;
    const [x, y] = portador.posicionDeDisparo();
    // Se PIDE soltar la bomba; no se mete la mano en la lista de proyectiles.
    // Que quepan tres a la vez es una regla de la partida (capitulo 7).
    mundo.soltarBomba(x, y);
  }
}
Artillero.nombre_ = 'artillero';

// Se desplaza a un lado y a otro por su cuenta, ademas de lo que haga la
// formacion. Rompe la reticula perfecta y obliga a apuntar de otra manera.
class Zigzag extends Habilidad {
  constructor(cada = 8, amplitud = 2) {
    super();
    if (cada <= 0 || amplitud <= 0) {
      throw new RangeError('un zigzag sin ritmo o sin amplitud no es un zigzag');
    }
    this.cada = cada; this.amplitud = amplitud;
    this._cuenta = 0; this._sentido = 1; this._desviacion = 0;
  }
  absorbeImpacto(portador) { return false; }
  alAvanzar(portador, mundo) {
    this._cuenta += 1;
    if (this._cuenta < this.cada) return;
    this._cuenta = 0;
    if (Math.abs(this._desviacion + this._sentido) > this.amplitud) {
      this._sentido = -this._sentido;
    }
    const destino = portador.caja().desplazada(this._sentido, 0);
    // El limite del mundo no lo negocia una habilidad.
    if (!destino.dentroDe(mundo.limites)) { this._sentido = -this._sentido; return; }
    this._desviacion += this._sentido;
    portador.desplazar(this._sentido, 0);
  }
}
Zigzag.nombre_ = 'zigzag';

// Varias habilidades en una sola. Es el argumento del libro, en diez lineas.
//
// Con herencia, un invasor con escudo Y regeneracion exige la clase
// `InvasorConEscudoYRegeneracion`; anadir una tercera convierte cuatro clases
// en ocho. Componiendolas no hay ninguna clase nueva: hay una lista.
//
// POSCONDICION (capitulo 15): esta habilidad termina cediendo si todas las que
// contiene terminan cediendo. No puede garantizar mas que lo que le den, y por
// eso la clausula se hereda hacia dentro en lugar de reinventarse.
class Combinada extends Habilidad {
  constructor(...partes) {
    super();
    if (partes.length < 2) throw new RangeError('combinar menos de dos no es combinar');
    this._partes = partes;
  }
  get partes() { return this._partes; }
  absorbeImpacto(portador) {
    // `some` se para en la primera que se lo come: un impacto gasta UNA carga,
    // no todas.
    return this._partes.some(h => h.absorbeImpacto(portador));
  }
  alAvanzar(portador, mundo) {
    for (const h of this._partes) h.alAvanzar(portador, mundo);
  }
}
Combinada.nombre_ = 'combinada';

const SIN_HABILIDAD = new SinHabilidad();
