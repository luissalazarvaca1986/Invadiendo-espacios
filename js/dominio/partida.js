// La partida: el modelo. No sabe dibujarse y no quiere saberlo.
//
// Capitulo 27. Esta clase es «lo que el juego ES». Como se ve es de la vista, y
// quien traduce las teclas en ordenes es del control. Aqui no hay ni un dibujo.
//
// ORQUESTA, que no es lo mismo que hacer el trabajo de todos: le pide a la
// formacion que avance ---ella sabra como---, a la estrategia que elija tirador,
// al canon que dispare. Y publica lo que ocurre sin saber quien escucha.
//
// Y es la unica que VE A LOS DOS A LA VEZ, por eso arbitra los impactos: ni la
// bala sabe contra que choco, ni el invasor sabe que habia una bala. Cuando dos
// objetos no pueden saber algo por separado, lo sabe quien los ve a los dos
// (capitulo 6).

'use strict';

const ANCHO = 44;
const ALTO = 24;
const FILA_CANON = 22;
const FILA_BUNKERES = 19;
const BOMBAS_SIMULTANEAS = 3;
const BONO_OLEADA = 50;
// Mas despacio que una bomba a proposito: si cayera igual de rapido no se
// podria llegar, y una recompensa inalcanzable es una recompensa que no existe.
const CAIDA_RECOMPENSA = 3;

class Partida {
  constructor({ semilla = 0, fabrica = null, estrategia = null, sucesos = null,
                arma = null, habilidadCanon = SIN_HABILIDAD,
                habilidadBunkeres = null, ancho = ANCHO, alto = ALTO,
                turnosMaximos = null } = {}) {
    // TODO LO DE FUERA ENTRA POR EL CONSTRUCTOR, el azar incluido. Sin eso la
    // partida no se puede repetir, y sin repetirla no se puede comprobar nada
    // (capitulo 26). Fijate en que no entran solo numeros: entran PIEZAS.
    this.limites = new Caja(0, 0, ancho, alto);
    this.semilla = semilla;
    this._azar = new Azar(semilla);
    this._fabrica = fabrica || new FabricaDeOleadas();
    this._estrategia = estrategia || new AlAzar();
    this.sucesos = sucesos || new Sucesos();

    this.oleada = 1;
    this.puntuacion = 0;
    this.turno = 0;
    this.turnosMaximos = turnosMaximos;
    this.desenlace = Desenlace.EN_JUEGO;

    this.formacion = this._fabrica.crear(this.oleada);
    this.canon = new Canon(new Caja(Math.floor(ancho / 2), FILA_CANON), 3, arma, habilidadCanon);
    this.bunkeres = [];
    for (let b = 0; b < 4; b++) {
      this.bunkeres.push(new Bunker(new Caja(5 + b * 11, FILA_BUNKERES, 4, 1), 3,
        habilidadBunkeres || SIN_HABILIDAD));
    }
    this.proyectiles = [];
    this.recompensas = [];
    this.ovni = null;
  }

  get estrategia() { return this._estrategia; }
  get fabrica() { return this._fabrica; }

  // --- consultas --------------------------------------------------------
  get enJuego() { return this.desenlace === Desenlace.EN_JUEGO; }

  balasEnVuelo() {
    return this.proyectiles.filter(p => p.vivo && p.bando === Bando.JUGADOR).length;
  }
  bombasEnVuelo() {
    return this.proyectiles.filter(p => p.vivo && p.bando === Bando.INVASION).length;
  }

  // Todo lo que ocupa un sitio. La vista no necesita saber mas.
  //
  // Anadir las recompensas fue esta linea. La vista NO SE TOCO: pide caja y
  // simbolo a lo que le den, y una recompensa sabe dar las dos cosas.
  *entidades() {
    yield* this.formacion.vivosIter();
    yield* this.bunkeres.filter(b => b.vivo);
    yield* this.recompensas.filter(r => r.vivo);
    yield* this.proyectiles.filter(p => p.vivo);
    if (this.ovni && this.ovni.vivo) yield this.ovni;
    if (this.canon.vivo) yield this.canon;
  }

  // --- ordenes del jugador. El control las traduce; aqui solo se obedecen.
  moverCanon(dx) { this.canon.mover(dx, this); }

  disparar() {
    // Un disparo puede ser mas de una bala desde que existe el tiro doble.
    for (const b of this.canon.disparar(this)) this.proyectiles.push(b);
  }

  abandonar() { if (this.enJuego) this._terminar(Desenlace.ABANDONADA); }

  // Se pide, no se mete la mano en la lista.
  //
  // Lo usan la estrategia de la formacion y la habilidad `Artillero`. Que
  // quepan tres bombas a la vez es una regla de la partida, y tiene que valer
  // para todo el que suelte una (capitulo 7).
  soltarBomba(x, y) {
    if (this.bombasEnVuelo() >= BOMBAS_SIMULTANEAS) return false;
    this.proyectiles.push(new Bomba(x, y));
    return true;
  }

  // --- un turno ---------------------------------------------------------
  avanzar() {
    if (!this.enJuego) return;
    this.turno += 1;
    // El limite es de la partida, no de quien la conduce. Antes lo ponia el
    // Control, y eso dejaba a la partida en EN_JUEGO para siempre si alguien la
    // hacia avanzar a mano: lo encontro una prueba de propiedades, no una
    // lectura (capitulo 31).
    if (this.turnosMaximos !== null && this.turno > this.turnosMaximos) {
      this.turno -= 1;
      this._terminar(Desenlace.LIMITE_DE_TURNOS);
      return;
    }

    for (const p of this.proyectiles.slice()) if (p.vivo) p.avanzar(this);
    this.proyectiles = this.proyectiles.filter(p => p.vivo);

    for (const r of this.recompensas.slice()) if (r.vivo) r.avanzar(this);
    this._recogerRecompensas();

    if (this.formacion.despejada) { this._siguienteOleada(); return; }

    this.formacion.avanzar(this);
    for (const b of this.bunkeres) b.avanzar(this);

    if (this.formacion.filaMasBaja() >= FILA_BUNKERES) {
      this._terminar(Desenlace.FORMACION_ABAJO);
      return;
    }

    this._quizaDisparar();
    this._quizaOvni();
  }

  // Quien ve al canon y a la recompensa a la vez es la partida.
  _recogerRecompensas() {
    if (this.canon.vivo) {
      const caja = this.canon.caja();
      for (const r of this.recompensas) {
        if (r.vivo && r.caja().corta(caja)) {
          const nueva = this.canon.mejorar(r.mejora);
          r.morir();
          // Una repetida se recoge igual ---no se queda ahi estorbando---,
          // pero no suma. El suceso lo dice.
          this.sucesos.publicar(Suceso.RECOMPENSA_RECOGIDA, {
            mejora: r.mejora.nombre_, nueva, puestas: this.canon.mejoras(),
          });
        }
      }
    }
    this.recompensas = this.recompensas.filter(r => r.vivo);
  }

  // La nave sabe QUE lleva; soltarlo es de quien ve el tablero.
  _soltarRecompensa(entidad) {
    const carga = entidad.carga;
    if (!carga) return;
    const c = entidad.caja();
    this.recompensas.push(new Recompensa(new Caja(c.x, c.y), carga, CAIDA_RECOMPENSA));
    this.sucesos.publicar(Suceso.RECOMPENSA_SOLTADA, { mejora: carga.nombre_, desde: c });
  }

  _quizaDisparar() {
    if (this._azar.random() >= 0.10 + 0.01 * this.oleada) return;
    const tirador = this._estrategia.elegir(this.formacion.tiradores(), this.canon.x, this._azar);
    if (tirador) {
      const [x, y] = tirador.posicionDeDisparo();
      this.soltarBomba(x, y);
    }
  }

  _quizaOvni() {
    if (this.ovni && this.ovni.vivo) { this.ovni.avanzar(this); return; }
    this.ovni = null;
    if (this._azar.random() < 0.01) {
      const desdeIzquierda = this._azar.random() < 0.5;
      const x = desdeIzquierda ? 0 : this.limites.derecha;
      // El OVNI siempre trae algo: es lo que hace que valga la pena
      // perseguirlo. Cual, depende de la oleada, y sin azar para que la
      // partida se pueda repetir (capitulo 31).
      this.ovni = new Ovni(new Caja(x, 0), desdeIzquierda ? 1 : -1, 100,
        MEJORAS[this.oleada % MEJORAS.length]);
    }
  }

  _siguienteOleada() {
    this.oleada += 1;
    this.puntuacion += BONO_OLEADA;
    this.formacion = this._fabrica.crear(this.oleada);
    this.proyectiles = this.proyectiles.filter(p => p.bando === Bando.JUGADOR && p.vivo);
    // Lo que ya cae se conserva: la oleada cambia, el tablero no se barre.
    this.recompensas = this.recompensas.filter(r => r.vivo);
    this.sucesos.publicar(Suceso.OLEADA_DESPEJADA, { numero: this.oleada });
  }

  _terminar(desenlace) {
    this.desenlace = desenlace;
    this.sucesos.publicar(Suceso.PARTIDA_TERMINADA, {
      puntuacion: this.puntuacion, oleada: this.oleada, desenlace,
    });
  }

  // --- impactos ---------------------------------------------------------
  // Quien decide que alguien muere es la partida: es la unica que ve a los dos.
  resolverImpactos(proyectil) {
    if (!proyectil.vivo) return;
    const caja = proyectil.caja();

    for (const b of this.bunkeres) {
      if (b.vivo && b.caja().corta(caja)) {
        b.recibirImpacto();
        // Un bunker para cualquier cosa, incluso lo que atraviesa invasores:
        // es un muro, no un enemigo. Y por eso aqui si se llama a morir().
        proyectil.morir();
        this.sucesos.publicar(Suceso.BUNKER_DANADO, { resistencia: b.resistencia, bunker: b });
        return;
      }
    }

    if (proyectil.bando === Bando.JUGADOR) {
      if (this.ovni && this.ovni.vivo && this.ovni.caja().corta(caja)) {
        this.puntuacion += this.ovni.puntos;
        const ovni = this.ovni;
        ovni.recibirImpacto();
        this._soltarRecompensa(ovni);
        // Que el proyectil siga o no es DEL PROYECTIL, no de aqui: una bala
        // perforante atraviesa y una normal se para.
        proyectil.impactar();
        this.sucesos.publicar(Suceso.OVNI_ABATIDO, { puntos: this.puntuacion, ovni });
        return;
      }
      const invasor = this.formacion.impactado(proyectil);
      if (invasor) {
        proyectil.impactar();
        // El invasor decide si el impacto lo mata: puede llevar escudo. Aqui
        // no se pregunta por que sobrevivio ---eso es asunto suyo---.
        if (invasor.recibirImpacto()) {
          this.puntuacion += invasor.puntos;
          this._soltarRecompensa(invasor);
          this.sucesos.publicar(Suceso.INVASOR_ABATIDO, {
            puntos: this.puntuacion, tipo: invasor.tipo, invasor, proyectil,
          });
        }
        return;
      }
    } else {
      if (this.canon.vivo && this.canon.caja().corta(caja)) {
        proyectil.impactar();
        const muerto = this.canon.recibirImpacto();
        this.sucesos.publicar(Suceso.CANON_ALCANZADO, { vidas: this.canon.vidas });
        if (muerto) this._terminar(Desenlace.SIN_VIDAS);
        return;
      }
    }
  }
}
