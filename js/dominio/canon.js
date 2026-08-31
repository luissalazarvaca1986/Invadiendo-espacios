// El canon: tiene un arma y unas vidas. No las hereda: las tiene.
//
// Capitulo 11. Y desde el 29 puede CAMBIAR de arma a mitad de partida sin ser
// otro canon: recoge una recompensa y se pone la mejora encima de lo que ya
// llevaba. Con herencia eso es imposible: la clase de un objeto no cambia.
//
// Fijate en lo que NO hay aqui: ni un `if` por tipo de mejora, ni un atributo
// `tieneDisparoDoble`, ni una lista de mejoras que alguien recorra. El canon no
// sabe cuantas mejoras existen. Sabe ponerse la que le den.
//
// Y NO ES UN SINGLETON, a proposito: hay un solo canon porque la raiz de
// composicion crea uno, no porque la clase lo impida. El capitulo 25 es entero
// sobre esa diferencia.

'use strict';

class Canon extends Entidad {
  constructor(caja, vidas = 3, arma = null, habilidad = SIN_HABILIDAD) {
    if (vidas <= 0) throw new RangeError('un canon nace con al menos una vida');
    super(caja);
    this._vidas = vidas;
    this._arma = arma || new Arma();
    this._habilidad = habilidad;
  }

  get vidas() { return this._vidas; }
  get arma() { return this._arma; }
  get x() { return this._caja.x; }

  mejoras() { return this._arma.mejoras(); }

  // Se pone una mejora encima de lo que ya tuviera. Devuelve si sirvio.
  //
  // LA MISMA MEJORA NO SE APILA DOS VECES, y no es una regla de diseno: es una
  // cifra. Cada `TiroDoble` DUPLICA las balas por disparo, asi que apilar diez
  // sale a 1024 balas por tecla. La primera version no lo impedia y la partida
  // se quedo dos minutos calculando. No hubo error ni excepcion: solo un juego
  // que dejo de responder (capitulo 29).
  mejorar(mejora) {
    if (this._arma.mejoras().includes(mejora.nombre_)) return false;
    this._arma = new mejora(this._arma);
    return true;
  }

  mover(dx, mundo) {
    const destino = this._caja.desplazada(dx, 0);
    if (destino.dentroDe(mundo.limites)) this._caja = destino;
  }

  // Las balas de este disparo, o ninguna si la rafaga entera no cabe.
  //
  // LA RAFAGA ENTRA O NO ENTRA. La primera version preguntaba «¿queda hueco?» y
  // luego soltaba las balas que fueran: con el tiro doble eso metia dos donde
  // cabia una, y el juego llego a tener siete balas en el aire con un arma de
  // seis. No lo vio ninguna lectura; lo vio el invariante que se vigila turno a
  // turno, en el turno 759 (capitulos 29 y 31).
  disparar(mundo) {
    const balas = this._arma.disparar(this._caja.x, this._caja.y - 1)
      .filter(b => b.caja().dentroDe(mundo.limites));
    if (mundo.balasEnVuelo() + balas.length > this._arma.balasMaximas) return [];
    return balas;
  }

  recibirImpacto() {
    if (this._habilidad.absorbeImpacto(this)) return false;
    this._vidas -= 1;
    if (this._vidas <= 0) { this.morir(); return true; }
    return false;
  }

  avanzar(mundo) { this._habilidad.alAvanzar(this, mundo); }
  simbolo() { return 'A'; }
}
