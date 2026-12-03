'use strict';
(() => {
  if (!window.RoboticsFirstClasses) return;
  const { games } = window.SecondGradeScenarios;
  const add = (id, ...rounds) => {
    games['rb1-' + id] = { flag: 'practiced', message: '¡Muy bien! Probaste cómo funciona tu invento.', rounds };
  };
  const choice = (prompt, art, choices, answer = 0) => ({
    type: 'choice', prompt, art, answer: String(answer), choices: choices.map((text, index) => [String(index), text]),
  });
  const match = (prompt, art, pairs) => ({
    type: 'match', prompt, art, pairs: pairs.map(([left, right], index) => [String(index), left, String(index), right]),
  });
  const order = (prompt, art, ...steps) => ({ type: 'order', prompt, art, steps: steps.map((label, index) => [String(index), label]) });

  const parts = [
    ['sensor', 'Sensor', 'Nota lo que pasa', 'mouse'],
    ['actuator', 'Motor', 'Mueve una parte', 'robot'],
    ['battery', 'Batería', 'Da energía', 'battery-pack'],
    ['control', 'Control', 'Da instrucciones', 'cpu'],
    ['body', 'Chasis', 'Sostiene las partes', 'boxbot'],
    ['cables', 'Cables', 'Conectan las partes', 'clip-lead'],
  ];
  add('robots-a', choice('¿Qué ayuda al robot a notar algo?', 'cardbot', ['El sensor', 'La batería', 'El chasis']),
    choice('¿Qué parte le da energía?', 'battery-pack', ['Un cable suelto', 'La batería', 'Una caja vacía'], 1));
  add('robots-b', { type: 'robot-assemble', prompt: 'Completa el robot. Coloca cada pieza donde cumple su trabajo.', parts });
  add('placa-a', { type: 'robot-circuit', mode: 'board', prompt: 'Conecta USB, Tierra y Espacio. Prueba cuando estén listos.' });

  const notes = [
    ['ArrowLeft', 'Do', 'foil-piano', 261.63], ['ArrowUp', 'Re', 'foil-piano', 293.66],
    ['ArrowDown', 'Mi', 'foil-piano', 329.63], ['ArrowRight', 'Sol', 'foil-piano', 392],
  ];
  const labNotes = [
    notes[0], notes[1], notes[2], ['ArrowRight', 'Fa', 'foil-piano', 349.23],
    [' ', 'Sol', 'foil-piano', 392], ['Click', 'La', 'foil-piano', 440],
  ];
  const lion = ['ArrowLeft', 'León', 'lion', 'assets/robotica-leon.ogg'];
  const safariPads = [
    lion, ['ArrowUp', 'Rinoceronte', 'rhino', 196], ['ArrowDown', 'Jirafa', 'giraffe', 392],
    ['ArrowRight', 'Cebra', 'zebra', 330], [' ', 'Búfalo', 'buffalo', 147],
  ];
  const sounds = (prompt, pads, pattern, theme = '') => ({ type: 'robot-sounds', prompt, pads, pattern, theme });
  add('placa-b', sounds('Toca las cuatro notas, crea una melodía libre y luego prueba Do y Sol.',
    notes, ['ArrowLeft', 'ArrowRight'], 'music'));
  add('senales-a', match('Relaciona cada tipo de señal con su ejemplo.', 'clip-lead', [
    ['Visual', 'Una luz se prende'], ['Auditiva', 'Suena una campana'], ['Táctil', 'El control vibra'], ['Electrónica', 'El teclado envía una tecla'],
  ]), { type: 'robot-device-pick', prompt: 'Selecciona los tres aparatos que pueden enviar una señal electrónica a un computador.',
    items: [['keyboard', 'Teclado USB', true], ['book', 'Cuaderno de papel', false], ['mouse', 'Mouse USB', true],
      ['clip-lead', 'Pinza suelta', false], ['foil-pad', 'Makey Makey conectado', true], ['cardbot', 'Robot de cartón', false]] },
    choice('¿Qué flecha envía la señal para subir?', 'foil-pad', ['→', '↑', '↓'], 1));
  const maze = (prompt, actor, goal, rows, item = null) => ({ type: 'robot-maze', prompt, actor, goal, rows, item });
  add('senales-b', maze('Lleva a la tripulante de A a B sin tocar a los extraterrestres.', 'astronaut', 'lander', [
    'A.X..', '..X.M', '.....',
  ]), maze('La nave cambió de lugar. Usa otras flechas para llegar.', 'astronaut', 'lander', [
    '...M.', '.X.X.', 'A....',
  ]));
  add('botones-a', { type: 'robot-button-cards', prompt: '¿Tiene un botón para usarlo? Elige Sí o No.', cards: [
    ['mouse', 'Mouse de computador', true], ['book', 'Libro de papel', false], ['keyboard', 'Teclado', true],
    ['pencil', 'Lápiz de madera', false], ['phone', 'Celular con botón de encendido', true], ['leaf', 'Hoja de árbol', false],
    ['flashlight', 'Linterna con interruptor', true], ['basketball', 'Pelota de baloncesto', false], ['foil-pad', 'Pulsador de foami', true],
  ] },
    { type: 'robot-circuit', mode: 'switch', prompt: 'Presiona para juntar las láminas y suelta para separarlas.' });
  add('botones-b', { type: 'robot-jump', prompt: 'Pulsa Espacio al llegar a la marca. Suelta el botón y prueba otro salto.', count: 3 });
  add('repaso-placa-a', order('Ordena lo que ocurre al usar el control.', 'foil-pad',
    'Presiono un botón', 'La placa envía una tecla', 'El juego hace una acción'),
    choice('Si el botón queda apretado, ¿qué haces para una nueva pulsación?', 'foil-pad', ['Suelto y pulso otra vez', 'Cambio el dibujo del robot', 'Mantengo el botón igual']));
  add('repaso-placa-b', sounds('Comprueba que estas dos flechas envían señales distintas.',
    [notes[1], notes[2]], ['ArrowUp', 'ArrowDown', 'ArrowUp']),
    choice('¿Qué revisamos primero si ninguna tecla llega desde la placa?', 'clip-lead', ['El color del teclado', 'USB y Tierra con el profesor', 'El tamaño del personaje'], 1));

  add('safari-a', { type: 'robot-device-pick',
    prompt: 'Selecciona los cuatro animales salvajes.',
    items: [['lion', 'León', true], ['dog', 'Perro de casa', false, '🐕'], ['giraffe', 'Jirafa', true],
      ['rhino', 'Rinoceronte', true], ['zebra', 'Cebra', true], ['cat', 'Gato de casa', false, '🐈']],
    check: 'Busca los animales de vida silvestre de la sabana.',
    success: 'El león, la jirafa, el rinoceronte y la cebra son animales salvajes.',
  });
  add('safari-b', sounds('Explora los cinco contactos. Observa qué animal se anima. Después, actívalos en orden.',
    safariPads, ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', ' '], 'savanna'));
  add('baloncesto-a', choice('La pelota pasó por el aro. ¿Qué hace el tablero?', 'hoop', ['Suma un punto', 'Quita un punto', 'Se queda igual']),
    choice('La pelota cayó al lado del aro. ¿Fue canasta?', 'basketball', ['Sí', 'Todavía no'], 1));
  add('baloncesto-b', { type: 'robot-hoop', prompt: 'Encesta con tu canasta real o practica la puntería en pantalla.', count: 3 });
  add('musica-a', { type: 'robot-device-pick',
    prompt: 'Selecciona los tres instrumentos musicales.',
    items: [['foil-piano', 'Piano', true], ['clip-lead', 'Pinza', false], ['guitar', 'Guitarra', true, '🎸'],
      ['door', 'Puerta', false, '🚪'], ['drum', 'Tambor', true, '🥁'], ['basketball', 'Balón', false]],
    check: 'Busca los objetos diseñados para tocar música.',
    success: 'El piano, la guitarra y el tambor son instrumentos musicales.',
  },
    match('Une cada sonido con su ejemplo.', 'foil-piano', [
      ['Pulsar una tecla del piano', 'Una nota musical'], ['Cerrar una puerta', 'Un sonido del salón'],
    ]));
  add('musica-b', sounds('Toca seis notas y crea una melodía. La se toca con Clic, con el puntero sobre su tecla.', labNotes,
    ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft'], 'music'), sounds('Toca Fa, Sol, La y Mi. Usa la tira de Clic o el mouse para La.', labNotes,
    ['ArrowRight', ' ', 'Click', 'ArrowDown'], 'music'));
  add('creati-bot-a', match('Cada persona puede ayudar con un trabajo.', 'boxbot', [
    ['Armar el cuerpo', 'Juntar las cajas'], ['Decorar', 'Dibujar la cara'], ['Probar las flechas', 'Mirar si el robot responde'],
  ]));
  add('creati-bot-b', maze('Con las flechas de Flip, lleva a Astro por los tres materiales hasta la nave.', 'astronaut', 'lander', [
    'A.C..', '.XXC.', 'C...M',
  ], 'battery-pack'));
  add('repaso-labs-a', match('¿Qué hace cada invento cuando lo usamos?', 'boxbot', [
    ['Safari', 'Suena un animal'], ['Canasta', 'Suma un punto'], ['Piano', 'Toca una nota'], ['CreatiBot', 'Mueve un personaje'],
  ]));
  add('repaso-labs-b', sounds('Elige la señal que pide el festival. Escucha un animal, marca un enceste y pon a bailar al robot.',
    [lion, [' ', 'Canasta', 'basketball', 392], ['ArrowUp', 'Robot', 'boxbot', 523.25]],
    ['ArrowLeft', ' ', 'ArrowUp'], 'festival'));
  games['rb1-senales-b'].extendedRounds = [{
    type: 'robot-meteors', prompt: 'Pulsa la flecha que aparece para esquivar cada meteoro.',
    turns: ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowUp',
      'ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp'],
  }];
  games['rb1-placa-b'].extendedRounds = [{
    type: 'robot-catch', prompt: 'Mueve la canasta con las flechas ← y →. Colócala debajo de cada fruta.',
    drops: [[3, 'pear', 'Pera'], [0, 'apple', 'Manzana'], [2, 'banana', 'Banano']],
  }];
  games['rb1-botones-b'].extendedRounds = [{
    type: 'robot-flight', prompt: 'Mantén Espacio para subir el cohete. Suelta para bajar y esquivar las rocas.',
    openings: ['up', 'down', 'up', 'down', 'up', 'down'],
  }];
  games['rb1-baloncesto-b'].extendedRounds = [{
    type: 'robot-hoop', prompt: 'Alinea la línea de tiro con el aro. Pulsa Espacio cuando la señal se ponga verde.',
    count: 10, digitalOnly: true,
  }];
  games['rb1-musica-b'].extendedRounds = [{
    type: 'robot-rhythm', prompt: 'Toca Martinillo siguiendo las notas que aparecen. Intenta completar al menos el 70 %.',
    pads: labNotes,
    pattern: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowLeft',
      'ArrowDown', 'ArrowRight', ' ', 'ArrowDown', 'ArrowRight', ' ',
      ' ', 'Click', ' ', 'ArrowRight', 'ArrowDown', 'ArrowLeft', ' ', 'Click', ' ', 'ArrowRight', 'ArrowDown', 'ArrowLeft',
      'ArrowLeft', ' ', 'ArrowLeft', 'ArrowLeft', ' ', 'ArrowLeft'],
  }];
})();
