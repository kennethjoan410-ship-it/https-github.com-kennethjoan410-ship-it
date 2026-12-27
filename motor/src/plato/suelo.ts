import {azar} from '../cine/pincel';

/* El piso de la ciudad del celular: placa azul con pistas, puntos de oro y letritas blancas. Se repite cada 40 metros sin que se note la costura.
   El canal alfa no es transparencia: dice qué tanto es de metal. */
export function placa(n = 2048) {
	const lienzo = () => {
		const c = document.createElement('canvas');
		c.width = c.height = n;
		return c.getContext('2d', {willReadFrequently: true})!;
	};
	const [x, m] = [lienzo(), lienzo()];
	const r = azar(77);
	const k = n / 40;
	x.fillStyle = '#1b2468';
	x.fillRect(0, 0, n, n);
	m.fillStyle = '#000';
	m.fillRect(0, 0, n, n);
	// repite en los bordes para que no haya costura
	const doble = (fn: () => void) => {
		for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) {
			for (const q of [x, m]) {
				q.save();
				q.translate(dx, dy);
			}
			fn();
			x.restore();
			m.restore();
		}
	};
	// manchas grandes de tono
	for (let i = 0; i < 40; i++) {
		const [cx, cy, w, h] = [r() * n, r() * n, (2 + r() * 9) * k, (2 + r() * 9) * k];
		const c = ['rgba(48,64,160,.35)', 'rgba(20,22,70,.5)', 'rgba(70,40,140,.28)'][Math.floor(r() * 3)];
		doble(() => {
			x.fillStyle = c;
			x.fillRect(cx, cy, w, h);
		});
	}
	const D = [[1, 0], [0.7071, 0.7071], [0, 1], [-0.7071, 0.7071], [-1, 0], [-0.7071, -0.7071], [0, -1], [0.7071, -0.7071]];
	for (let i = 0; i < 90; i++) {
		let [a, b] = [r() * n, r() * n];
		let d = Math.floor(r() * 8);
		const ps: [number, number][] = [[a, b]];
		for (let j = 0; j < 3 + r() * 4; j++) {
			const l = (d % 2 ? 1 + r() * 3 : 2 + r() * 8) * k;
			a += D[d][0] * l;
			b += D[d][1] * l;
			ps.push([a, b]);
			d = (d + (r() < 0.5 ? 1 : 7)) % 8;
		}
		const g = 1 + Math.floor(r() * 5);
		const w = (0.1 + r() * 0.12) * k;
		const oro = r() < 0.12;
		doble(() => {
			for (let q = 0; q < g; q++) {
				for (const z of [x, m]) {
					z.beginPath();
					ps.forEach(([u, v], j) => {
						const o = (q - g / 2) * w * 2.3;
						const s = ps[Math.min(ps.length - 1, j + 1)];
						const e = ps[Math.max(0, j - 1)];
						const L = Math.hypot(s[0] - e[0], s[1] - e[1]) || 1;
						const [nx, ny] = [-(s[1] - e[1]) / L, (s[0] - e[0]) / L];
						if (j) z.lineTo(u + nx * o, v + ny * o);
						else z.moveTo(u + nx * o, v + ny * o);
					});
					z.lineWidth = w;
					z.lineJoin = 'round';
				}
				x.strokeStyle = oro ? '#d99a34' : '#3c58c4';
				x.stroke();
				m.strokeStyle = oro ? '#ddd' : '#555';
				m.stroke();
			}
		});
	}
	// agujeritos con aro de oro
	for (let i = 0; i < 260; i++) {
		const [a, b, q] = [r() * n, r() * n, (0.12 + r() * 0.16) * k];
		doble(() => {
			for (const [z, c, d] of [[x, '#e6ae49', '#0a0d2c'], [m, '#eee', '#000']] as const) {
				z.fillStyle = c;
				z.beginPath();
				z.arc(a, b, q, 0, 7);
				z.fill();
				z.fillStyle = d;
				z.beginPath();
				z.arc(a, b, q * 0.5, 0, 7);
				z.fill();
			}
		});
	}
	// letritas de la placa
	x.fillStyle = 'rgba(200,214,255,.75)';
	for (let i = 0; i < 70; i++) {
		const [a, b, g] = [r() * n, r() * n, r() < 0.3 ? Math.PI / 2 : 0];
		const t = ['R', 'C', 'L', 'U', 'Q'][Math.floor(r() * 5)] + Math.floor(10 + r() * 890);
		const s = (0.34 + r() * 0.2) * k;
		doble(() => {
			x.save();
			x.translate(a, b);
			x.rotate(g);
			x.font = `600 ${s}px sans-serif`;
			x.fillText(t, 0, 0);
			x.strokeStyle = 'rgba(200,214,255,.55)';
			x.lineWidth = 0.05 * k;
			x.strokeRect(-0.2 * k, 0.3 * k, 1.6 * k, 0.9 * k);
			x.restore();
		});
	}
	const a = x.getImageData(0, 0, n, n);
	const b = m.getImageData(0, 0, n, n).data;
	for (let i = 3; i < a.data.length; i += 4) a.data[i] = b[i - 1];
	return a;
}
