// -*- coding: utf-8 -*-
//
//  El mismo diseño, en Java. Apéndice B de «Invadiendo Espacios».
//
//  No es el juego entero: es el NÚCLEO del diseño ---entidad, invasor,
//  formación, habilidad, geometría--- escrito en un lenguaje donde el
//  compilador exige lo que Python deja a tu criterio.
//
//  Está aquí por dos motivos, y ninguno es que Java sea mejor:
//
//    1. Demostrar sobre la página lo que el libro anterior dejó enunciado:
//       que un diseño sobrevive al cambio de tecnología. Las clases, los
//       contratos y las responsabilidades son EXACTAMENTE los mismos.
//
//    2. Enseñar el dimensionado del dato donde se declara en la variable.
//       En Python el ancho lo decide el contenedor; aquí lo decide el tipo,
//       y la decisión de diseño es la misma.
//
//  Se ejecuta sin compilar aparte, con Java 11 o posterior:
//
//      java Invadiendo.java
//
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public final class Invadiendo {

    // ---------------------------------------------------------------
    //  Geometría: un objeto de valor. En Java, un `record` es
    //  inmutable por construcción, igual que el NamedTuple de Python.
    // ---------------------------------------------------------------
    record Caja(short x, short y, short ancho, short alto) {

        Caja(int x, int y) {
            this((short) x, (short) y, (short) 1, (short) 1);
        }

        int derecha() { return x + ancho - 1; }
        int abajo()   { return y + alto - 1; }

        boolean corta(Caja otra) {
            return x <= otra.derecha() && otra.x <= derecha()
                && y <= otra.abajo()   && otra.y <= abajo();
        }

        Caja desplazada(int dx, int dy) {
            return new Caja((short) (x + dx), (short) (y + dy), ancho, alto);
        }

        boolean dentroDe(Caja limite) {
            return x >= limite.x && derecha() <= limite.derecha()
                && y >= limite.y && abajo()   <= limite.abajo();
        }
    }

    // ---------------------------------------------------------------
    //  Tipos propios. Aquí el dimensionado SE DECLARA: `byte` para lo
    //  que va de 0 a 127, `short` para las coordenadas. En Python esto
    //  mismo se decide eligiendo el contenedor (capítulo 19).
    // ---------------------------------------------------------------
    enum TipoInvasor {
        PULPO((byte) 10, (byte) 1, 'W'),
        CANGREJO((byte) 20, (byte) 1, 'M'),
        CALAMAR((byte) 30, (byte) 1, 'X'),
        ACORAZADO((byte) 50, (byte) 2, '#');

        final byte puntos;
        final byte resistencia;
        final char simbolo;

        TipoInvasor(byte puntos, byte resistencia, char simbolo) {
            this.puntos = puntos;
            this.resistencia = resistencia;
            this.simbolo = simbolo;
        }
    }

    // ---------------------------------------------------------------
    //  Contratos. Lo que en Python era un Protocol y una clase
    //  abstracta, aquí son una interface y una clase abstracta.
    //  La DECISIÓN de separarlos es la misma (capítulos 12 y 16).
    // ---------------------------------------------------------------
    interface Colisionable {
        Caja caja();
    }

    interface Habilidad {
        /**
         * ¿Se come este impacto? true = el portador no lo sufre.
         *
         * POSCONDICIÓN: la sucesión de respuestas a llamadas sucesivas debe
         * terminar dando false. Ni Java ni Python pueden comprobar esto: es
         * la cláusula del capítulo 15, y hay que probarla.
         */
        boolean absorbeImpacto();

        default void alAvanzar() { }
    }

    static final Habilidad SIN_HABILIDAD = new Habilidad() {
        public boolean absorbeImpacto() { return false; }
    };

    static final class Escudo implements Habilidad {
        private byte cargas;

        Escudo(int cargas) { this.cargas = (byte) cargas; }

        public boolean absorbeImpacto() {
            if (cargas > 0) { cargas--; return true; }
            return false;
        }
    }

    // ---------------------------------------------------------------
    //  Entidad: trae escrito lo común y deja abierto lo que cada cual
    //  hace distinto. Y aquí el compilador SÍ obliga: `private` no se
    //  puede saltar, y `abstract` impide instanciar sin implementar.
    // ---------------------------------------------------------------
    abstract static class Entidad implements Colisionable {
        private Caja caja;
        private boolean vivo = true;

        Entidad(Caja caja) { this.caja = caja; }

        public Caja caja() { return caja; }
        protected void situar(Caja nueva) { this.caja = nueva; }

        boolean vivo() { return vivo; }
        void morir() { vivo = false; }

        abstract void avanzar(Caja limites);

        char simbolo() { return '?'; }
    }

    static final class Invasor extends Entidad {
        private final TipoInvasor tipo;
        private final byte fila;
        private final byte columna;
        private byte resistencia;
        private final Habilidad habilidad;

        Invasor(TipoInvasor tipo, int fila, int columna, Caja caja,
                Habilidad habilidad) {
            super(caja);
            if (fila < 0 || columna < 0) {
                throw new IllegalArgumentException(
                    "un invasor nace en un sitio de la formacion");
            }
            this.tipo = tipo;
            this.fila = (byte) fila;
            this.columna = (byte) columna;
            this.resistencia = tipo.resistencia;
            this.habilidad = habilidad;
        }

        int columna() { return columna; }
        int puntos()  { return tipo.puntos; }

        void desplazar(int dx, int dy) { situar(caja().desplazada(dx, dy)); }

        boolean recibirImpacto() {
            if (habilidad.absorbeImpacto()) return false;
            if (--resistencia <= 0) { morir(); return true; }
            return false;
        }

        @Override void avanzar(Caja limites) { habilidad.alAvanzar(); }

        @Override char simbolo() { return tipo.simbolo; }
    }

    // ---------------------------------------------------------------
    //  La formación sabe lo que sus miembros no pueden saber. Mismo
    //  argumento que el capítulo 11, misma clase.
    // ---------------------------------------------------------------
    static final class Formacion {
        private final List<Invasor> invasores;
        private int sentido = 1;
        private int cuenta = 0;
        private final int divisorCadencia;

        Formacion(List<Invasor> invasores, int divisorCadencia) {
            if (invasores.isEmpty()) {
                throw new IllegalArgumentException(
                    "una formacion sin invasores no es una formacion");
            }
            this.invasores = invasores;
            this.divisorCadencia = divisorCadencia;
        }

        long vivos() { return invasores.stream().filter(Entidad::vivo).count(); }

        int cadencia() { return 1 + (int) (vivos() / divisorCadencia); }

        boolean despejada() { return vivos() == 0; }

        int sentido() { return sentido; }

        void avanzar(Caja limites) {
            if (++cuenta < cadencia()) return;
            cuenta = 0;
            boolean tocaBorde = invasores.stream().filter(Entidad::vivo)
                .anyMatch(i -> !i.caja().desplazada(sentido, 0).dentroDe(limites));
            if (tocaBorde) {
                sentido = -sentido;
                invasores.forEach(i -> i.desplazar(0, 1));
            } else {
                invasores.forEach(i -> i.desplazar(sentido, 0));
            }
        }

        Optional<Invasor> impactado(Caja proyectil) {
            return invasores.stream().filter(Entidad::vivo)
                .filter(i -> i.caja().corta(proyectil)).findFirst();
        }
    }

    // ---------------------------------------------------------------
    //  La misma fábrica del capítulo 20.
    // ---------------------------------------------------------------
    static final class FabricaDeOleadas {
        private static final TipoInvasor[] POR_FILA = {
            TipoInvasor.CALAMAR, TipoInvasor.CANGREJO, TipoInvasor.CANGREJO,
            TipoInvasor.PULPO, TipoInvasor.PULPO
        };
        private final int columnas, filas, oleadaAcorazados, oleadaEscudos;

        FabricaDeOleadas(int columnas, int filas,
                         int oleadaAcorazados, int oleadaEscudos) {
            this.columnas = columnas;
            this.filas = filas;
            this.oleadaAcorazados = oleadaAcorazados;
            this.oleadaEscudos = oleadaEscudos;
        }

        Formacion crear(int numero) {
            int descenso = Math.min(numero - 1, 4);
            List<Invasor> hechos = new ArrayList<>();
            for (int fila = 0; fila < filas; fila++) {
                TipoInvasor tipo = POR_FILA[fila % POR_FILA.length];
                if (fila == 0 && numero >= oleadaAcorazados) {
                    tipo = TipoInvasor.ACORAZADO;
                }
                for (int col = 0; col < columnas; col++) {
                    Habilidad h = (fila == 0 && numero >= oleadaEscudos)
                        ? new Escudo(1) : SIN_HABILIDAD;
                    hechos.add(new Invasor(tipo, fila, col,
                        new Caja(2 + col * 3, 1 + fila * 2 + descenso), h));
                }
            }
            return new Formacion(hechos, 6);
        }
    }

    // ---------------------------------------------------------------
    //  Comprobaciones. El apéndice no vale nada si no se ejecuta.
    // ---------------------------------------------------------------
    private static int fallos = 0;

    static void comprobar(String que, boolean condicion) {
        System.out.printf("  [%s] %s%n", condicion ? "ok " : "FALLA", que);
        if (!condicion) fallos++;
    }

    public static void main(String[] args) {
        Caja limites = new Caja((short) 0, (short) 0, (short) 44, (short) 24);
        FabricaDeOleadas fabrica = new FabricaDeOleadas(11, 5, 3, 5);

        System.out.println("El mismo diseno, en Java:");

        Formacion o1 = fabrica.crear(1);
        comprobar("la oleada 1 tiene 55 invasores", o1.vivos() == 55);
        comprobar("con 55 vivos la cadencia es 10", o1.cadencia() == 10);

        Formacion o7 = fabrica.crear(7);
        comprobar("la oleada 7 se pide sin jugar seis", o7.vivos() == 55);

        // Invariante: no se puede nacer fuera de la formacion.
        boolean rechazado = false;
        try {
            new Invasor(TipoInvasor.PULPO, -3, 0, new Caja(2, 1), SIN_HABILIDAD);
        } catch (IllegalArgumentException e) {
            rechazado = true;
        }
        comprobar("un invasor no nace en la fila -3", rechazado);

        // Invariante: una formacion vacia no existe.
        rechazado = false;
        try {
            new Formacion(new ArrayList<>(), 6);
        } catch (IllegalArgumentException e) {
            rechazado = true;
        }
        comprobar("una formacion vacia no es una formacion", rechazado);

        // Composicion: la misma habilidad, sin subclase.
        Invasor conEscudo = new Invasor(TipoInvasor.CALAMAR, 0, 0,
            new Caja(2, 1), new Escudo(1));
        comprobar("el escudo se come el primer impacto",
                  !conEscudo.recibirImpacto());
        comprobar("y el segundo impacto lo mata",
                  conEscudo.recibirImpacto());

        // Poscondicion del capitulo 15: toda habilidad termina cediendo.
        Habilidad h = new Escudo(3);
        boolean cede = false;
        for (int i = 0; i < 1000 && !cede; i++) cede = !h.absorbeImpacto();
        comprobar("toda habilidad termina cediendo", cede);

        // Objeto de valor: desplazar no cambia el original.
        Caja a = new Caja(3, 4);
        Caja b = a.desplazada(2, 0);
        comprobar("desplazar produce otra caja, no mueve esta",
                  a.equals(new Caja(3, 4)) && b.equals(new Caja(5, 4)));

        // La formacion baja al tocar el borde: mecanica del capitulo 11.
        int antes = o1.sentido();
        for (int i = 0; i < 400; i++) o1.avanzar(limites);
        comprobar("la formacion cambia de sentido al tocar el borde",
                  o1.sentido() != antes);

        System.out.printf("%n%s%n", fallos == 0
            ? "Todas las comprobaciones pasan."
            : fallos + " comprobacion(es) fallan.");
        System.exit(fallos == 0 ? 0 : 1);
    }
}
