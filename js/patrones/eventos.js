// Observer: enterarse sin preguntar.
//
// Capitulo 22. El dolor que resuelve: sin esto, el invasor tendria que conocer
// al marcador para sumarle puntos, al reproductor de sonido para que suene y a
// la vista para que parpadee. Tres parametros mas en su constructor, que la
// fabrica tendria que repartir entre 55; y para probar que un impacto lo mata
// habria que montar medio programa.
//
// QUIEN MUERE NO TIENE POR QUE SABER QUIEN LE LLORA.
//
// Y publica la partida, no el invasor: publica quien YA ESTABA MIRANDO, no
// quien protagoniza. A la partida no le anade ninguna dependencia; le anade una
// linea.

'use strict';

const Suceso = Object.freeze({
  INVASOR_ABATIDO: 'INVASOR_ABATIDO',
  OVNI_ABATIDO: 'OVNI_ABATIDO',
  BUNKER_DANADO: 'BUNKER_DANADO',
  CANON_ALCANZADO: 'CANON_ALCANZADO',
  OLEADA_DESPEJADA: 'OLEADA_DESPEJADA',
  RECOMPENSA_SOLTADA: 'RECOMPENSA_SOLTADA',
  RECOMPENSA_RECOGIDA: 'RECOMPENSA_RECOGIDA',
  PARTIDA_TERMINADA: 'PARTIDA_TERMINADA',
});

// Publicador. No sabe quien escucha, y ese es todo el punto.
class Sucesos {
  constructor() { this._oyentes = new Map(); }

  suscribir(suceso, oyente) {
    if (!this._oyentes.has(suceso)) this._oyentes.set(suceso, []);
    this._oyentes.get(suceso).push(oyente);
  }

  publicar(suceso, datos = {}) {
    for (const oyente of this._oyentes.get(suceso) || []) oyente(datos);
  }

  oyentesDe(suceso) { return (this._oyentes.get(suceso) || []).length; }
  get totalOyentes() { let n = 0; for (const l of this._oyentes.values()) n += l.length; return n; }
}
