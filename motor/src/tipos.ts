export type Palabra = {
	texto: string;
	inicio: number;
	fin: number;
	escena: number;
	enfasis: boolean;
};

export type Gesto = 'saludo' | 'senala' | 'brazos' | 'piensa' | 'normal';

export type Escena = {
	/** cuándo empieza la escena (el giro de cámara), en segundos */
	inicio: number;
	fin: number;
	/** cuándo empieza a hablar en esta escena */
	vozInicio: number;
	vozFin: number;
	texto: string;
	titular: string;
	/** ruta dentro de public/ (p. ej. reel/mi-tema/img/0.jpg) o null */
	imagen: string | null;
	icono: string | null;
	/** texto grande que se ve en la pantalla cuando no hay imagen (p. ej. "70%") */
	dato: string | null;
	color: string;
	gesto: Gesto;
};

export type Paleta = 'dia' | 'atardecer' | 'noche';

export type PropsReel = {
	duracion: number;
	paleta: Paleta;
	escenas: Escena[];
	palabras: Palabra[];
	/** apertura de la boca en cada cuadro (0 a 1) */
	boca: number[];
	semilla: number;
	/** cuándo revienta el confeti del cierre (va con la palabra clave de la última escena) */
	confeti?: number;
	/** solo para la portada: Chispa con los ojos abiertos */
	sinParpadeo?: boolean;
};
