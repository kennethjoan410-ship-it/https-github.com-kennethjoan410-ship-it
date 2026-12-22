import {azar, clamp, lerp} from '../util';
import type {P2} from './figuras';
import type {Postura} from './monito';

/* Actuación: cada personaje tiene una lista de poses clave y todo lo demás sale solo.
   Los números pasan por un resorte (se pasan tantito y regresan), la cabeza y las manos llegan un poquito después
   que el cuerpo, la muñeca se arrastra, el pecho respira y los pies quedan clavados al piso al caminar. */

const HZ = 120;
type Resorte = [frecuencia: number, amortigua: number, retraso: number];
const CUERPO: Resorte = [3.1, 0.62, 0];
const CABEZA: Resorte = [2.8, 0.56, 0.035];
const MANO: Resorte = [3.5, 0.52, 0.02];
const CARA: Resorte = [7, 0.85, 0];
const LENTO: Resorte = [2.2, 0.8, 0];

const NUM: Record<string, {v: number; r: Resorte}> = {
	x: {v: 0, r: [2.6, 0.8, 0]},
	y: {v: 0, r: [5, 0.9, 0]},
	z: {v: 0, r: [2.6, 0.85, 0]},
	escala: {v: 1, r: CUERPO},
	giro: {v: 0, r: CUERPO},
	tronco: {v: 0, r: CUERPO},
	curva: {v: 0, r: CUERPO},
	cadera: {v: 0, r: [2.7, 0.62, 0]},
	hombros: {v: 0, r: [4.2, 0.55, 0.01]},
	cabeza: {v: 0, r: CABEZA},
	cabezaSube: {v: 0, r: CABEZA},
	mira: {v: 0, r: [4.4, 0.72, 0]},
	cejas: {v: 0, r: CARA},
	cejasSuben: {v: 0, r: CARA},
	gesto: {v: 0.6, r: CARA},
	anchoBoca: {v: 0.085, r: CARA},
	boca: {v: 0, r: CARA},
	baja: {v: 0, r: [3.4, 0.55, 0]},
	giroI: {v: 0, r: [4.4, 0.5, 0.05]},
	giroD: {v: 0, r: [4.4, 0.5, 0.05]},
	objI: {v: 0, r: [2.4, 0.42, 0.04]},
	objD: {v: 0, r: [2.4, 0.42, 0.04]},
	pieGiroI: {v: 0, r: [6, 0.9, 0]},
	pieGiroD: {v: 0, r: [6, 0.9, 0]},
	rodilla: {v: 0, r: LENTO},
	/** cuánto gesticula al hablar (0 nada, 1 normal) */
	habla: {v: 1, r: LENTO},
	/** cuánto tiembla */
	tiembla: {v: 0, r: LENTO},
};
const PAR: Record<string, {r: Resorte}> = {
	manoI: {r: MANO},
	manoD: {r: MANO},
	codoI: {r: [3, 0.8, 0]},
	codoD: {r: [3, 0.8, 0]},
	pupila: {r: [9, 0.9, 0]},
	pieI: {r: [6.5, 0.9, 0]},
	pieD: {r: [6.5, 0.9, 0]},
};
/** a partir de qué cambio toma impulso cada cosa */
const IMPULSO: Record<string, number> = {giro: 0.12, tronco: 0.12, curva: 0.12, cabeza: 0.14, manoI: 0.2, manoD: 0.2, baja: 0.08};
const FIJOS = ['ojos', 'ojoI', 'ojoD', 'formaI', 'formaD', 'ladoI', 'ladoD', 'puntaI', 'puntaD', 'brazoIAtras', 'brazoDAtras', 'brazoIFrente', 'brazoDFrente', 'visible'] as const;

export type Pose = Partial<Postura> & {habla?: number; tiembla?: number};
export type Clave = {
	t: number;
	q: Pose;
	/** cuánto tarda la meta en llegar (segundos); 0 es de golpe y el resorte hace lo demás */
	d?: number;
	/** corta: aparece ya en la pose, sin moverse (cambio de toma) */
	corte?: boolean;
	/** más rápido o más lento que lo normal */
	v?: number;
	/** sin tomar impulso antes de moverse */
	seco?: boolean;
};

export type Voz = {boca: number[]; lineas: {inicio: number; fin: number}[]};
/** tramo en que camina o corre: del punto a al punto b */
export type Tramo = {t0: number; t1: number; de: [number, number]; a: [number, number]; paso?: number; alto?: number; corre?: number; puntillas?: number; suave?: number};

const suave = (k: number) => k * k * (3 - 2 * k);

/** pista de un número: metas con tiempo y un resorte que las persigue */
class Pista {
	private v: Float32Array;
	constructor(claves: {t: number; v: number; d: number; corte: boolean; k: number}[], r: Resorte, private t0: number, t1: number) {
		const n = Math.max(2, Math.ceil((t1 - t0) * HZ) + 2);
		this.v = new Float32Array(n);
		const [f0, z, ret] = r;
		let x = claves[0].v;
		let vel = 0;
		let i = -1;
		let desde = x;
		let meta = claves[0];
		const h = 1 / HZ;
		for (let k = 0; k < n; k++) {
			const t = t0 + k * h;
			while (i + 1 < claves.length && t >= claves[i + 1].t + (claves[i + 1].corte ? 0 : ret)) {
				i++;
				const c = claves[i];
				if (c.corte) {
					x = c.v;
					vel = 0;
				}
				desde = k ? this.objetivo(meta, desde, t - ret) : c.v;
				meta = c;
			}
			const ob = this.objetivo(meta, desde, t - ret);
			const w = 2 * Math.PI * f0 * meta.k;
			// dos pasos chicos para que no se dispare
			for (let q = 0; q < 2; q++) {
				vel += (w * w * (ob - x) - 2 * z * w * vel) * h * 0.5;
				x += vel * h * 0.5;
			}
			this.v[k] = x;
		}
	}
	private objetivo(c: {t: number; v: number; d: number; corte: boolean}, desde: number, t: number) {
		if (c.corte || c.d <= 0) return c.v;
		return lerp(desde, c.v, suave(clamp((t - c.t) / c.d)));
	}
	en(t: number) {
		const u = clamp((t - this.t0) * HZ, 0, this.v.length - 1.001);
		const i = Math.floor(u);
		return lerp(this.v[i], this.v[i + 1], u - i);
	}
}

export class Actor {
	private claves: (Clave & {propia: boolean})[];
	private nums = new Map<string, Pista>();
	private pares = new Map<string, [Pista, Pista]>();
	private azarosos: number[];
	private parpados: number[] = [];
	/** separación de cada pie cuando está parado */
	private abre: number;
	private brazo: number;
	constructor(claves: Clave[], private o: {t0: number; t1: number; semilla: number; voz?: Voz; m: {brazo: number; cintura: number}; tramos?: Tramo[]}) {
		this.brazo = o.m.brazo;
		this.abre = o.m.cintura * 0.52 + 0.012;
		// cada pose hereda lo que no menciona de la anterior
		const cs = [...claves].sort((a, b) => a.t - b.t);
		this.claves = [];
		let base: Pose = {};
		for (const c of cs) {
			base = {...(c.corte ? {} : base), ...c.q};
			this.claves.push({...c, q: base, propia: c.q.x !== undefined || c.q.z !== undefined});
		}
		const r = azar(o.semilla * 77 + 3);
		this.azarosos = Array.from({length: 8}, () => r() * 6.28);
		for (let t = o.t0 + 0.5 + r() * 1.4; t < o.t1; t += 1.5 + r() * 2.4) this.parpados.push(t);
	}
	/** metas de un número; si el cambio es grande, antes toma impulso hacia el otro lado */
	private lista(f: (q: Pose) => number, impulso = 0) {
		const r: {t: number; v: number; d: number; corte: boolean; k: number}[] = [];
		this.claves.forEach((c, i) => {
			const v = f(c.q);
			const a = this.claves[i - 1];
			if (impulso && a && !c.corte && !c.seco) {
				const va = f(a.q);
				if (Math.abs(v - va) > impulso && c.t - a.t > 0.3) r.push({t: c.t - 0.1, v: va - 0.14 * (v - va), d: 0.07, corte: false, k: 1.5});
			}
			r.push({t: c.t, v, d: c.d ?? 0.12, corte: !!c.corte, k: c.v ?? 1});
		});
		return r;
	}
	private num(k: string) {
		let p = this.nums.get(k);
		if (!p) {
			const {v, r} = NUM[k];
			p = new Pista(this.lista((q) => (q as Record<string, number | undefined>)[k] ?? v, IMPULSO[k]), r, this.o.t0, this.o.t1);
			this.nums.set(k, p);
		}
		return p;
	}
	private par(k: string, base: P2) {
		let p = this.pares.get(k);
		if (!p) {
			const {r} = PAR[k];
			const de = (i: 0 | 1) => new Pista(this.lista((q) => ((q as Record<string, P2 | undefined>)[k] ?? base)[i], IMPULSO[k]), r, this.o.t0, this.o.t1);
			p = [de(0), de(1)];
			this.pares.set(k, p);
		}
		return p;
	}
	private usa(k: string) {
		return this.claves.some((c) => (c.q as Record<string, unknown>)[k] !== undefined);
	}
	private voz(t: number) {
		const v = this.o.voz;
		if (!v) return 0;
		const f = t * 30;
		const i = Math.floor(f);
		return lerp(v.boca[i] ?? 0, v.boca[i + 1] ?? 0, f - i);
	}
	/** fuerza de la voz, ya sin el temblor de cada sílaba */
	private aliento(t: number) {
		let s = 0;
		for (let k = -3; k <= 3; k++) s += this.voz(t + k * 0.045);
		return s / 7;
	}
	private activa(t: number) {
		return this.o.voz?.lineas.find((l) => t > l.inicio - 0.05 && t < l.fin + 0.02);
	}
	en(t: number): Postura {
		let i = 0;
		for (let k = 0; k < this.claves.length; k++) if (t >= this.claves[k].t) i = k;
		const c = this.claves[i].q;
		const q: Record<string, unknown> = {};
		for (const k of FIJOS) if (c[k] !== undefined) q[k] = c[k];
		for (const k of Object.keys(NUM)) if (this.usa(k)) q[k] = this.num(k).en(t);
		const br = this.brazo;
		const mI = this.par('manoI', [-0.07, -br * 0.975]);
		const mD = this.par('manoD', [0.07, -br * 0.975]);
		const lee = (p: [Pista, Pista], u: number): P2 => [p[0].en(u), p[1].en(u)];
		const manoI = lee(mI, t);
		const manoD = lee(mD, t);
		for (const [k, base] of [['codoI', [-1, -0.35]], ['codoD', [1, -0.35]], ['pupila', [0, 0]], ['pieI', [-this.abre, 0]], ['pieD', [this.abre, 0]]] as [string, P2][]) if (this.usa(k)) q[k] = lee(this.par(k, base), t);
		const h = 1 / 60;
		// la muñeca se queda atrás cuando la mano va rápido
		const arrastre = (p: [Pista, Pista], m: P2) => {
			const a = lee(p, t - 0.02);
			const b = lee(p, t - 0.02 - h);
			const vx = (a[0] - b[0]) / h;
			const vy = (a[1] - b[1]) / h;
			const l = Math.hypot(m[0], m[1]) || 1;
			return clamp((-(vx * -m[1] + vy * m[0]) / l) * 0.13, -0.75, 0.75);
		};
		q.giroI = ((q.giroI as number) ?? 0) + arrastre(mI, manoI);
		q.giroD = ((q.giroD as number) ?? 0) + arrastre(mD, manoD);
		// vida: respira, se mece, gesticula con la voz
		const z = this.azarosos;
		const res = Math.sin(t * 2.0 + z[0]);
		const habla = this.o.voz ? ((q.habla as number) ?? 1) : 0;
		const a = this.aliento(t);
		const v = this.voz(t);
		const ln = this.activa(t);
		const tb = (q.tiembla as number) ?? 0;
		const tr = tb ? tb * 0.012 * Math.sin(t * 83 + z[1]) : 0;
		q.estira = 1 + 0.007 * res + 0.022 * habla * (a - 0.3) * (ln ? 1 : 0);
		q.curva = ((q.curva as number) ?? 0) + 0.018 * Math.sin(t * 1.1 + z[2]) + 0.05 * habla * a * Math.sin(t * 4.6 + z[3]) + tr * 0.8;
		q.cadera = ((q.cadera as number) ?? 0) + 0.006 * Math.sin(t * 0.9 + z[4]);
		q.cabeza = ((q.cabeza as number) ?? 0) + 0.016 * Math.sin(t * 1.4 + z[5]) + 0.075 * habla * a * Math.sin(t * 6.1 + z[6]);
		q.cabezaSube = ((q.cabezaSube as number) ?? 0) + 0.02 * habla * a + 0.004 * res;
		q.cejasSuben = ((q.cejasSuben as number) ?? 0) + 0.7 * habla * a;
		q.hombros = ((q.hombros as number) ?? 0) + 0.004 * res + 0.012 * habla * a;
		const bate = 0.032 * habla * a;
		q.manoI = [manoI[0] + 0.006 * Math.sin(t * 1.7 + z[1]) + bate * Math.sin(t * 7.3 + z[2]) + tr, manoI[1] + 0.006 * Math.sin(t * 2.0 + z[3]) + bate * Math.cos(t * 6.4 + z[4])] as P2;
		q.manoD = [manoD[0] + 0.006 * Math.sin(t * 1.6 + z[5]) + bate * Math.sin(t * 6.9 + z[6]) - tr, manoD[1] + 0.006 * Math.sin(t * 1.9 + z[7]) + bate * Math.cos(t * 7.7 + z[0])] as P2;
		if (ln) {
			q.boca = Math.max((q.boca as number) ?? 0, v);
			if (c.gesto === undefined && v > 0.1) q.gesto = 0.7;
		}
		const p = this.parpados.find((x) => t >= x && t < x + 0.16);
		q.parpadeo = p === undefined ? 0 : Math.sin(((t - p) / 0.16) * Math.PI);
		const tramo = this.o.tramos?.find((x) => t >= x.t0 && t < x.t1);
		if (tramo) this.camina(q as Postura, tramo, t);
		else {
			// ya llegó: se queda ahí, salvo que una pose posterior lo mande a otro lado
			const fin = [...(this.o.tramos ?? [])].reverse().find((x) => t >= x.t1);
			if (fin && !this.claves.some((k) => k.propia && k.t >= fin.t1 && t >= k.t)) {
				q.x = fin.a[0];
				q.z = fin.a[1];
			}
			// todavía no arranca: espera en la salida
			const sale = fin ? undefined : this.o.tramos?.[0];
			if (sale && !this.claves.some((k) => k.propia && t >= k.t)) {
				q.x = sale.de[0];
				q.z = sale.de[1];
			}
		}
		return q as Postura;
	}
	/** pasos: cada pie se queda clavado mientras carga el cuerpo */
	private camina(q: Postura, m: Tramo, t: number) {
		const T = m.t1 - m.t0;
		const u = clamp((t - m.t0) / T);
		// arranca y frena suave; en medio va parejo
		const s = m.suave ?? 0.18;
		const av = (k: number) => {
			const n = 1 - s;
			if (k < s) return (k * k) / (2 * s * n);
			if (k > 1 - s) return 1 - ((1 - k) * (1 - k)) / (2 * s * n);
			return (k - s / 2) / n;
		};
		const dx = m.a[0] - m.de[0];
		const dz = m.a[1] - m.de[1];
		const largo = Math.hypot(dx, dz);
		const paso = m.paso ?? 0.34;
		const pasos = Math.max(2, Math.round(largo / paso));
		const L = largo / pasos; // de un pie al otro
		const d = av(u) * largo;
		const corre = m.corre ?? 0;
		const alto = m.alto ?? lerp(0.06, 0.15, corre);
		const cx = this.abre;
		q.x = m.de[0] + (dx * d) / (largo || 1);
		q.z = m.de[1] + (dz * d) / (largo || 1);
		const dir = Math.sign(dx) || 1;
		// si va hacia la cámara o de espaldas, los pies casi no abren a los lados
		const plano = Math.abs(dx) / (largo || 1);
		const pie = (fase: number, l: number): [P2, number] => {
			// un ciclo son dos pasos; el pie apoya durante "carga" del ciclo
			const carga = lerp(0.56, 0.38, corre);
			const w = (((d / (2 * L) + fase) % 1) + 1) % 1;
			let fx: number;
			let fy = 0;
			let g = 0;
			if (w < carga) {
				const k = w / carga;
				fx = lerp(carga * L, -carga * L, k);
				g = k < 0.18 ? lerp(0.32, 0, k / 0.18) : k > 0.72 ? -lerp(0, 0.62, (k - 0.72) / 0.28) : 0;
				if (k > 0.72) fy = 0.035 * ((k - 0.72) / 0.28);
				if (m.puntillas) {
					g = -0.5;
					fy = 0.035;
				}
			} else {
				const k = (w - carga) / (1 - carga);
				fx = lerp(-carga * L, carga * L, suave(k));
				fy = 0.035 * (1 - k) + alto * Math.sin(Math.PI * k) ** 1.1;
				g = lerp(-0.62, 0.32, suave(k));
				if (m.puntillas) g = lerp(-0.7, -0.4, k);
			}
			return [[fx * dir * plano + l * cx * lerp(1, 0.35, plano), fy], g * dir * lerp(0.2, 1, plano)];
		};
		const [pI, gI] = pie(0, -1);
		const [pD, gD] = pie(0.5, 1);
		const ent = Math.min(suave(clamp((t - m.t0) / 0.12)), suave(clamp((m.t1 - t) / 0.16)));
		const quieto: [P2, P2] = [[-cx, 0], [cx, 0]];
		q.pieI = [lerp(quieto[0][0], pI[0], ent), pI[1] * ent];
		q.pieD = [lerp(quieto[1][0], pD[0], ent), pD[1] * ent];
		q.pieGiroI = gI * ent;
		q.pieGiroD = gD * ent;
		if (plano > 0.35) q.puntaI = q.puntaD = dir;
		q.rodilla = plano > 0.35 ? dir : 0;
		const f = (d / L) * Math.PI;
		const rebote = lerp(0.022, 0.06, corre);
		q.y = (q.y ?? 0) + corre * 0.05 * Math.abs(Math.sin(f + 0.6)) * ent;
		q.baja = (q.baja ?? 0) + (rebote * (0.5 + 0.5 * Math.cos(2 * f)) + 0.02 + corre * 0.03) * ent;
		q.giro = (q.giro ?? 0) + dir * plano * lerp(0.05, 0.2, corre) * ent;
		q.curva = (q.curva ?? 0) + 0.05 * Math.sin(f + 0.5) * ent;
		q.cabeza = (q.cabeza ?? 0) - dir * plano * lerp(0.03, 0.12, corre) * ent + 0.03 * Math.sin(2 * f + 1) * ent;
		// los brazos van al revés de las piernas (si la pose los deja sueltos):
		// el de adelante cruza por enfrente y sube; el otro se va por detrás del cuerpo
		const amp = lerp(0.15, 0.3, corre) * ent * plano;
		for (const [k, l] of [['manoI', -1], ['manoD', 1]] as ['manoI' | 'manoD', number][]) {
			const h = q[k] as P2;
			if (h[1] >= -this.brazo * 0.62) continue;
			const v = l * Math.cos(f) * dir; // -1 atrás, 1 adelante (hacia donde camina)
			const dentro = v * dir * l < 0;
			if (dentro && v < 0) q[k === 'manoI' ? 'brazoIAtras' : 'brazoDAtras'] = true;
			q[k] = [h[0] + v * dir * amp * (dentro ? 0.85 : 1), h[1] + ent * (corre * 0.13 + Math.max(0, v) * lerp(0.06, 0.24, corre) + Math.max(0, -v) * 0.05)];
		}
	}
}
