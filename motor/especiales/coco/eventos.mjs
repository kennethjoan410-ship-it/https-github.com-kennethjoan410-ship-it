// En qué segundo pasa cada cosa. Sale de las palabras grabadas, así lo que se ve y lo que suena caen juntos.
// Para verlos en una lista:  node ver_eventos.mjs

const plano = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-zñ]/g, '').replace(/ñ/g, 'n');

export function eventos(T) {
	const num = Object.fromEntries(T.lineas.map((l, i) => [l.id, i]));
	const L = (id) => T.lineas[num[id]];
	const w = (id, frag, n = 0) => {
		const xs = T.palabras.filter((p) => p.linea === num[id] && plano(p.texto).includes(frag));
		if (!xs[n]) throw new Error(`No encontré "${frag}" en la línea ${id}`);
		return xs[n].inicio;
	};
	const E = {fin: T.duracion};
	// 1. el gancho
	E.frena = 0.6;
	E.ojo1 = w('gancho', 'tres') - 0.02;
	E.ojo2 = E.ojo1 + 0.17;
	E.ojo3 = w('gancho', 'ojos') + 0.02;
	E.uno = w('gancho', 'uno');
	E.susto = L('porunojo').inicio;
	// 2. la flor y el botón
	E.s2 = L('boton').inicio - 0.12;
	E.palmera1 = w('boton', 'palmera');
	E.flor = w('boton', 'florecita');
	E.boton = w('boton', 'boton');
	// 3. crece y se llena de agua
	E.crece1 = w('crece', 'crece', 0);
	E.crece2 = w('crece', 'crece', 1);
	E.crece3 = w('crece', 'crece', 2);
	E.abre1 = w('crece', 'dentro') - 0.3;
	E.llena = w('crece', 'llena') - 0.45;
	E.agua1 = w('crece', 'agua');
	// 4. la carne
	E.siete = w('carne', 'siete');
	E.carne0 = w('carne', 'empieza');
	E.carne1 = w('carne', 'carne');
	E.blanca = w('carne', 'blanca');
	// 5. madura y se cae
	E.cierra1 = L('maduro').inicio - 0.06;
	E.madura0 = E.cierra1 + 0.42;
	E.maduro = w('maduro', 'maduro');
	E.ayno = L('ayno').inicio;
	E.pum = w('pum', 'pum');
	E.cae = E.pum - 1.1; // aquí empieza el grito
	E.truena = E.cae - 0.36; // se rompe el tallo
	E.rebote = E.pum + 0.5;
	E.auch = L('auch').inicio;
	E.micoco = w('auch', 'coco');
	// 6. el mar
	E.ola1 = L('mar').inicio - 0.06;
	E.flota = w('mar', 'flota');
	E.viaje0 = w('mar', 'puede') - 0.05;
	E.viaje1 = w('mar', 'dias') + 0.4;
	E.pez1 = E.viaje0 + 0.15;
	E.gaviota = E.viaje0 + 1.35;
	E.pez2 = E.viaje0 + 1.15;
	E.llegamos = L('llegamos').inicio;
	// 7. la playa y la lluvia
	E.ola2 = L('playa').inicio - 0.06;
	E.playa = w('playa', 'playa');
	E.afeita = E.playa + 0.22;
	E.llueve = w('playa', 'llueve') - 0.12;
	E.trueno = w('playa', 'llueve') + 0.02;
	E.ojo = w('playa', 'ojo');
	E.suave = w('playa', 'suave');
	E.asoma = w('playa', 'abre') + 0.02;
	// 8. la esponja
	E.s8 = L('esponja').inicio - 0.04;
	E.esponja = w('esponja', 'esponja');
	E.toma = w('esponja', 'toma');
	E.agua2 = w('esponja', 'agua');
	E.come = w('esponja', 'come');
	E.carne2 = w('esponja', 'carne');
	E.rico = L('rico').inicio;
	// 9. rompe la cáscara
	E.cierra2 = L('cascara').inicio - 0.14;
	E.fuerza = w('cascara', 'fuerza');
	E.raja1 = E.fuerza + 0.28;
	E.raja2 = E.fuerza + 0.68;
	E.rompe = w('cascara', 'rompe');
	E.cascara = w('cascara', 'cascara');
	E.tarda = w('cascara', 'tarda');
	E.dosmeses = w('cascara', 'meses');
	E.naci = L('naci').inicio;
	E.yanaci = w('naci', 'naci', 1);
	// 10. otra palmera
	E.s10 = L('palmera').inicio - 0.06;
	E.sube = w('palmera', 'nace') - 0.05;
	E.arriba = w('palmera', 'mas') - 0.1;
	E.mas = w('palmera', 'mas');
	E.cocos = w('palmera', 'cocos');
	E.hola = L('hola').inicio;
	// 11. la pregunta
	E.s11 = L('pregunta').inicio - 0.1;
	E.agua3 = w('pregunta', 'agua');
	E.carne3 = w('pregunta', 'carne');
	E.oigan = L('nocoman').inicio;
	E.comenta = L('comenta').inicio;
	E.huye = L('comenta').inicio + 0.62;
	E.regresa = T.duracion - 1.12;
	return E;
}
