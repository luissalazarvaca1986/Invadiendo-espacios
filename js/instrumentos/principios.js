// El registro de principios: que se acaba de aplicar, y sobre que objetos.
//
// ESTE ARCHIVO ES UN INSTRUMENTO, NO PARTE DEL JUEGO, y la diferencia importa
// mas de lo que parece. La partida no sabe que existe:
//
//   * lo que puede, lo escucha ---se SUSCRIBE a `Sucesos`, igual que se
//     suscribiria un marcador o un reproductor de sonido---. Que un panel
//     entero se pueda enganchar sin tocar una linea del juego ES el capitulo 22
//     funcionando delante de ti;
//   * y lo que no se publica ---que el bucle sea polimorfico, que un escudo
//     ceda una carga--- lo MIRA desde fuera, comparando el estado con el del
//     turno anterior. Mirar no es participar.
//
// Si este archivo obligara a cambiar `partida.js`, el instrumento estaria mal
// hecho: seria una responsabilidad mas de una clase que ya tiene cinco.

'use strict';

class RegistroDePrincipios {
  constructor(maximo = 400) {
    this.entradas = [];
    this.maximo = maximo;
    this.cuenta = Object.create(null);   // cuantas veces se ha visto cada uno
    this._previo = null;
    this._vistas = new Set();            // clases que ya han pasado por el bucle
  }

  // clave: la del catalogo. sujeto: los objetos concretos, entre parentesis.
  anotar(turno, clave, sujeto, nota = '') {
    const c = POR_CLAVE[clave];
    this.entradas.push({
      turno, clave, sujeto, nota,
      nombre: c ? c.nombre : clave,
      cap: c ? c.cap : null,
      grupo: c ? c.grupo : 'concepto',
    });
    this.cuenta[clave] = (this.cuenta[clave] || 0) + 1;
    if (this.entradas.length > this.maximo) this.entradas.shift();
  }

  ultimas(n) { return this.entradas.slice(-n).reverse(); }

  // Hay principios que se aplican en cada turno ---traducir una tecla, elegir
  // tirador---. Anotarlos siempre ahoga el panel; no anotarlos nunca los deja
  // apagados como si no ocurrieran. Se anotan con freno.
  _puedo(clave, turno, cada) {
    if (!this._ultimoDe) this._ultimoDe = Object.create(null);
    if (turno - (this._ultimoDe[clave] ?? -1e9) < cada) return false;
    this._ultimoDe[clave] = turno;
    return true;
  }

  // Lo llama el control cuando una tecla se convierte en una orden del juego.
  // El juego no entiende teclas: entiende cinco palabras.
  ordenTraducida(turno, tecla, orden) {
    if (!this._puedo('adapter', turno, 120)) return;
    this.anotar(turno, 'adapter', `«${tecla}» → ${orden}`,
      'El juego no sabe que existe un teclado: entiende cinco palabras y ya');
  }

  // Lo llama la raiz de composicion al guardar un marcador.
  marcadorAnotado(turno, repositorio, puntos) {
    this.anotar(turno, 'repository',
      `${repositorio.constructor.name}.anotar(${puntos})`,
      'Dice «anotar», no «escribir un JSON». El contrato lo define el juego, con sus palabras');
  }

  // ------------------------------------------------------------------
  //  Lo que se escucha: Observer, con el publicador del propio juego.
  // ------------------------------------------------------------------
  engancharA(partida) {
    const s = partida.sucesos;
    const t = () => partida.turno;

    s.suscribir(Suceso.INVASOR_ABATIDO, d => {
      this.anotar(t(), 'observer',
        `${d.tipo.nombre} abatido → ${s.oyentesDe(Suceso.INVASOR_ABATIDO)} oyente(s)`,
        'El invasor no conoce al marcador. Publica quien ya estaba mirando: la partida');
      if (d.proyectil instanceof BalaPerforante) {
        this.anotar(t(), 'ocp',
          `BalaPerforante atraviesa (le quedan ${d.proyectil.atraviesa})`,
          'Clase nueva, y ni un `if` en la partida: `impactar()` es del proyectil');
      }
    });

    s.suscribir(Suceso.OVNI_ABATIDO, d => {
      this.anotar(t(), 'herencia', 'Ovni abatido',
        'No hereda de Invasor: no tiene columna, no baja y no cuenta para despejar');
    });

    s.suscribir(Suceso.CANON_ALCANZADO, d => {
      this.anotar(t(), 'encapsulamiento',
        `Cañón alcanzado → le quedan ${d.vidas} vidas`,
        'Nadie le bajó las vidas desde fuera: se le pidió recibirImpacto() y decidió él');
    });

    // Solo cuando un bunker se rompe del todo: que le den es rutina.
    s.suscribir(Suceso.BUNKER_DANADO, d => {
      if (d.resistencia > 0) return;
      this.anotar(t(), 'abstraccion', 'un búnker se deshace',
        'Paró cualquier cosa, incluso lo que atraviesa invasores: es un muro, no un enemigo');
    });

    // ---- el que pediste explicitamente: habilidad aplicada a objeto ----
    s.suscribir(Suceso.RECOMPENSA_SOLTADA, d => {
      this.anotar(t(), 'composicion',
        `${d.mejora} soltado por la nave abatida`,
        'La nave sabía QUÉ llevaba y no sabe soltarlo: soltarlo es de quien ve el tablero');
    });

    s.suscribir(Suceso.RECOMPENSA_RECOGIDA, d => {
      if (d.nueva) {
        this.anotar(t(), 'decorador',
          `${d.mejora} envuelve al Arma → Cañón`,
          `Puestas: ${d.puestas.join(' + ') || 'ninguna'}. Se apilan, y el orden no importa`);
        this.anotar(t(), 'ocp', `Arma extendida sin abrir el Cañón`,
          'El cañón no sabe cuántas mejoras existen: sabe ponerse la que le den');
      } else {
        this.anotar(t(), 'decorador', `${d.mejora} repetida: se recoge y no suma`,
          'Apilar diez TiroDoble son 1 024 balas por tecla. Lo encontró ejecutarlo, no leerlo');
      }
    });

    s.suscribir(Suceso.OLEADA_DESPEJADA, d => {
      const trae = this._loQueTrae(partida, d.numero);
      this.anotar(t(), 'factory', `se pidió la oleada ${d.numero}`,
        trae ? `Trae: ${trae}. La partida no sabe cómo se compone` : 'La partida no sabe cómo se compone');
    });

    s.suscribir(Suceso.PARTIDA_TERMINADA, d => {
      this.anotar(t(), 'srp', `partida terminada: ${d.desenlace}`,
        'El límite es de la partida, no de quien la conduce. Lo encontró una prueba de propiedades');
    });
  }

  _loQueTrae(partida, numero) {
    const nombres = [];
    if (numero >= partida.fabrica.oleadaAcorazados) nombres.push('acorazados');
    for (const r of partida.fabrica.progresion) {
      if (numero >= r.desde) nombres.push(r.nombre);
    }
    return nombres.join(', ');
  }

  // ------------------------------------------------------------------
  //  Lo que se mira: comparar el estado con el del turno anterior.
  //  El juego no publica esto porque no le hace falta a nadie del juego.
  // ------------------------------------------------------------------
  observar(partida) {
    const foto = this._fotografiar(partida);
    const p = this._previo;
    const t = partida.turno;

    if (p) {
      // Polimorfismo: una sola orden y cuantas clases la obedecen.
      //
      // Se anota cuando aparece una clase que NO SE HABIA VISTO en esta
      // partida, y cada tanto un recuento. La primera version anotaba cada
      // vez que cambiaba el conjunto ---o sea, cada vez que nacia o moria una
      // bomba--- y ahogaba el panel: cincuenta lineas de polimorfismo por cada
      // una de todo lo demas. Un registro que lo cuenta todo no cuenta nada.
      const nuevas = foto.clases.filter(c => !this._vistas.has(c));
      if (nuevas.length) {
        for (const c of nuevas) this._vistas.add(c);
        this.anotar(t, 'polimorfismo',
          `${nuevas.join(', ')} entra${nuevas.length > 1 ? 'n' : ''} al bucle`,
          `Ya son ${this._vistas.size} clases obedeciendo avanzar(). No hizo falta tocar el bucle`);
      } else if (t > 0 && t % 200 === 0) {
        this.anotar(t, 'polimorfismo',
          `avanzar() → ${foto.entidades} objetos de ${foto.clases.length} clases`,
          `${foto.clases.join(', ')}. Busca esos nombres en el bucle: no están`);
      }
      // Liskov: la poscondicion que la firma no puede expresar, cumpliendose.
      if (foto.cargas < p.cargas) {
        this.anotar(t, 'lsp', `un Escudo cedió una carga (quedan ${foto.cargas})`,
          'La poscondición se cumple: la sucesión de respuestas termina dando falso');
      }
      // Zigzag: una habilidad que mueve a su portador, sin sacarlo del tablero.
      if (foto.zigzags > 0 && foto.desvio !== p.desvio) {
        this.anotar(t, 'composicion', `Zigzag desplaza a ${foto.zigzags} invasor(es)`,
          'El invasor no decide cuándo avanza la formación, pero sí puede moverse además');
      }
      // Strategy: la invasion elige tirador. Pasa constantemente, asi que se
      // anota cuando la bomba es NUEVA y con freno: un registro que lo cuenta
      // todo no cuenta nada.
      if (foto.bombas > p.bombas && foto.artilleros === 0 && this._puedo('strategy', t, 90)) {
        this.anotar(t, 'strategy',
          `${partida.estrategia.constructor.nombre_} eligió tirador`,
          'Una cuarta forma de disparar sería una clase nueva. La partida no se abre');
      }
      // Artillero: bombas que no vienen de la estrategia.
      if (foto.bombas > p.bombas && foto.artilleros > 0) {
        this.anotar(t, 'isp', `Artillero soltó bomba sin esperar turno`,
          'Pide soltarBomba(): quien decide si cabe otra es la partida, no la habilidad');
      }
      // Combinada: dos habilidades en un portador, sin una clase nueva.
      if (foto.combinadas > 0 && p.combinadas === 0) {
        this.anotar(t, 'composicion', `Combinada(Escudo + Regeneracion) → ${foto.combinadas} invasor(es)`,
          'Con herencia serían 256 clases. Aquí es una lista de dos');
      }
    }
    this._previo = foto;
  }

  _fotografiar(partida) {
    const clases = new Set();
    let entidades = 0;
    for (const e of partida.entidades()) { clases.add(e.constructor.name); entidades += 1; }

    let cargas = 0, zigzags = 0, artilleros = 0, combinadas = 0, desvio = 0;
    for (const i of partida.formacion.vivosIter()) {
      const h = i.habilidad;
      const partes = h instanceof Combinada ? h.partes : [h];
      if (h instanceof Combinada) combinadas += 1;
      for (const parte of partes) {
        if (parte instanceof Escudo) cargas += parte.cargas;
        if (parte instanceof Zigzag) { zigzags += 1; desvio += parte._desviacion; }
        if (parte instanceof Artillero) artilleros += 1;
      }
    }
    return {
      clases: [...clases].sort(), entidades, cargas, zigzags, artilleros,
      combinadas, desvio, bombas: partida.bombasEnVuelo(),
    };
  }

  // Lo que se anota una sola vez, al montar el juego. Es la raiz de
  // composicion contada en voz alta.
  alArrancar(partida) {
    this.anotar(0, 'inyeccion',
      `Partida recibe Fabrica, ${partida.estrategia.constructor.nombre_}, Sucesos y Azar(${partida.semilla})`,
      'No fabrica ninguna. Con la misma semilla, la misma partida hasta la última bomba');
    this.anotar(0, 'singleton',
      'hay UN cañón, y lo garantiza la raíz de composición',
      'No una clase que prohíba el segundo. De «debe haber uno» no se deduce «prohíbe dos»');
    this.anotar(0, 'composicion',
      `Cañón tiene Arma(${partida.canon.arma.constructor.nombre_}) y una habilidad`,
      'No hereda de ellas: las tiene, y por eso puede cambiarlas a mitad de partida');
    this.anotar(0, 'factory',
      `se pidió la oleada ${partida.oleada} → Formacion(${partida.formacion.vivos} invasores)`,
      'La partida no sabe cuántas filas tiene ni desde qué oleada hay blindados');
    this.anotar(0, 'abstraccion',
      `Entidad: un contrato de 4 cosas para 7 clases distintas`,
      'Ocupar un sitio, seguir vivo, avanzar y saber con qué letra se pinta');
    this.anotar(0, 'clases',
      `1 clase Invasor → ${partida.formacion.vivos} objetos`,
      'El molde y la pieza. Cuando muera el de la esquina, la clase seguirá ahí');
    this.anotar(0, 'atributos',
      'Invasor guarda 5 cosas; los puntos NO',
      'Los puntos se deducen del tipo. Si algo se puede deducir, no se guarda');
    this.anotar(0, 'metodos',
      'al cañón se le pide mover(dx); no se le escribe la posición',
      'Se le pide; no se le hace. Él comprueba que no se sale del tablero');
    this.anotar(0, 'constructores',
      'Invasor(fila −3) e Formacion([]) son imposibles de crear',
      'El invariante se garantiza al nacer, y a partir de ahí ningún método pregunta');
    this.anotar(0, 'interfaces',
      'Colisionable pide 1 método; Entidad trae 4 y uno abierto',
      'La interfaz comprueba; la clase abstracta además ayuda. Confundirlas produce las dos mal');
    this.anotar(0, 'dip',
      'Partida depende de «una estrategia», no de AlAzar',
      'Y el contrato es del juego, no de quien lo cumple. Cámbiala arriba: la partida no se abre');
    this.anotar(0, 'mvc',
      'modelo (dominio) · vista (consola) · control (bucle)',
      'La vista pide caja y símbolo. El modelo no sabe que hay una pantalla');

    this._previo = this._fotografiar(partida);
    for (const c of this._previo.clases) this._vistas.add(c);
    this.anotar(0, 'polimorfismo',
      `avanzar() → ${this._previo.entidades} objetos de ${this._previo.clases.length} clases`,
      `${this._previo.clases.join(', ')}. Busca esos nombres en el bucle: no están`);
  }
}
