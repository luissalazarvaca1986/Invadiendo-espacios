// Repository: guardar y recuperar sin saber donde.
//
// Capitulo 24. El dolor que resuelve no es guardar ---son diez numeros---: es
// PODER PROBARLO. Sin una segunda implementacion, cada tanda de medicion
// escribe en el almacen de verdad y las pruebas se pisan entre si.
//
// Fijate en el VOCABULARIO, que es lo que distingue este patron de meter una
// interfaz por medio: dice `anotar` y `mejores`, no `escribir` ni `leerJson`.
// El contrato lo define el juego, con sus palabras. Si lo definiera el almacen
// hablaria de claves y de cadenas, y no se habria invertido nada: solo se
// habria anadido un intermediario (capitulo 17).

'use strict';

class RepositorioMarcadores {
  mejores() { throw new TypeError('un repositorio tiene que saber devolver los mejores'); }
  anotar(puntos, oleada) { throw new TypeError('un repositorio tiene que saber anotar'); }
}

// Una lista, y se pierde. La usan las pruebas y las tandas de medicion.
//
// No es de adorno: una necesidad de prueba es una segunda implementacion
// legitima, y esta se usa cada vez que se mide algo.
class EnMemoria extends RepositorioMarcadores {
  constructor() { super(); this._tabla = []; }
  mejores() { return this._tabla.slice(); }
  anotar(puntos, oleada) {
    this._tabla.push({ puntos, oleada });
    this._tabla.sort((a, b) => b.puntos - a.puntos);
    this._tabla = this._tabla.slice(0, 10);
    return this.mejores();
  }
}

// El almacen de verdad de esta version: el navegador.
//
// Y aqui esta el pago del patron. En la version de escritorio esta misma clase
// escribe un JSON en el disco; aqui escribe en `localStorage`. El juego no se
// entero del cambio, porque nunca supo que existia un disco.
class EnNavegador extends RepositorioMarcadores {
  constructor(clave = 'invadiendo:marcadores') { super(); this._clave = clave; }
  mejores() {
    try { return JSON.parse(localStorage.getItem(this._clave)) || []; }
    catch (e) { return []; }   // un navegador puede negarse, y no es un fallo del juego
  }
  anotar(puntos, oleada) {
    const tabla = this.mejores();
    tabla.push({ puntos, oleada });
    tabla.sort((a, b) => b.puntos - a.puntos);
    const diez = tabla.slice(0, 10);
    try { localStorage.setItem(this._clave, JSON.stringify(diez)); } catch (e) { }
    return diez;
  }
}
