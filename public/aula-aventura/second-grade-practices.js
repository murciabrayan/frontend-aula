'use strict';
(() => {
  const games = window.SecondGradeScenarios.games;
  const add = (name, flag, message, ...rounds) => {
    games[`g2r-${name}`] = { flag, message, rounds };
  };
  const choose = (prompt, art, answer, options, scene) => ({
    type: 'choice', prompt, art, answer: String(answer), scene,
    choices: options.map((label, index) => [String(index), label]),
  });
  const match = (prompt, art, pairs) => ({
    type: 'match', prompt, art,
    pairs: pairs.map(([left, right], index) => [index, left, index, right]),
  });
  const sort = (prompt, bins, cards) => ({
    type: 'sort', prompt,
    bins: bins.map((label, index) => [String(index), label]),
    cards: cards.map(([label, bin, art], index) => [index, label, String(bin), art]),
  });
  const order = (prompt, art, ...steps) => ({ type: 'order', prompt, art, steps: steps.map((label, index) => [index, label]) });
  const pattern = (figures, answer) => ({ ...choose('Completa el lugar vacío. Puedes elegir la figura o arrastrarla.', 'rug', answer,
    ['★ Estrella', '● Círculo', '■ Cuadrado', '▲ Triángulo']), figures });

  add('desktop-zones', 'classified', 'Relacionaste las zonas del escritorio con sus funciones.',
    match('Une cada zona con su función.', 'monitor', [
      ['Menú Inicio', 'Reúne programas'], ['Buscador', 'Encuentra archivos o programas'],
      ['Notificaciones', 'Muestran avisos'], ['Accesos rápidos', 'Abren elementos frecuentes'],
    ]));
  add('paint-pairs', 'classified', 'Reconociste cómo dibujar, corregir y acercar la vista.',
    { ...match('Destapa tarjetas para unir cada herramienta con su función.', 'paint', [
      ['Lápiz', 'Dibuja al arrastrar'], ['Deshacer', 'Revierte el último cambio'],
      ['Rehacer', 'Recupera la acción deshecha'], ['Zoom', 'Acerca o aleja la vista'],
    ]), type: 'memory' });
  add('save-order', 'organized', 'Ordenaste el guardado y la comprobación del archivo.',
    order('Ordena la ruta en el Explorador de archivos y Paint.', 'folder', 'Abrir Documentos', 'Crear la carpeta', 'Dibujar en Paint', 'Guardar el dibujo con nombre en la carpeta', 'Abrir el dibujo para comprobar'));
  add('pieces', 'classified', 'Relacionaste los componentes con su función.',
    match('Une las piezas externas con su función.', 'tower', [
      ['Monitor', 'Muestra imágenes'], ['Mouse', 'Mueve el puntero'], ['Teclado', 'Escribe y activa funciones'], ['Gabinete', 'Protege las piezas internas'],
    ]),
    match('Relaciona las piezas internas.', 'motherboard', [
      ['Procesador', 'Ejecuta instrucciones'], ['RAM', 'Sostiene datos mientras trabajas'],
      ['Almacenamiento', 'Conserva archivos'], ['Tarjeta madre', 'Conecta las piezas'],
    ]));
  add('parts-words', 'organized', 'Reconstruiste las definiciones de las piezas.',
    order('Ordena para explicar la RAM.', 'ram', 'La memoria RAM', 'mantiene datos', 'mientras usamos', 'un programa.'),
    order('Ordena para explicar el gabinete.', 'tower', 'El gabinete', 'protege', 'los componentes internos.'));
  add('word-search', 'foundWords', 'Encontraste cinco piezas y revisaste para qué sirven.', {
    type: 'wordSearch', prompt: 'Busca de izquierda a derecha o de arriba abajo.',
    rows: ['MOUSEPR', 'MZISAEA', 'ZBAQSRM', 'TECLADO', 'FAPSCLU', 'MONITOR', 'LOSNCPU'],
    words: [
      ['MOUSE', 'Mueve el puntero.', 'mouse'], ['RAM', 'Sostiene datos mientras trabajas.', 'ram'],
      ['TECLADO', 'Escribe y da instrucciones.', 'keyboard'], ['MONITOR', 'Muestra imágenes.', 'monitor'],
      ['CPU', 'Ejecuta instrucciones.', 'cpu'],
    ],
  });
  add('hw-compare', 'tested', 'Diferenciaste las piezas de las instrucciones de un programa.',
    choose('¿Qué parte de esta frase es hardware? «Dibujo con el mouse en Paint».', 'mouse', 1, ['Paint', 'El mouse', 'La herramienta Lápiz']),
    choose('¿Qué ejemplo es software?', 'window', 2, ['La pantalla', 'El teclado', 'Un navegador']));
  add('tic-sort', 'classified', 'Reconociste situaciones en las que usamos las TIC.',
    sort('¿Usamos las TIC en esta situación?', ['Sí', 'No'], [
      ['Hacer una videollamada', 0, 'monitor'], ['Recortar papel', 1, 'basket'],
      ['Consultar un mapa digital', 0, 'window'], ['Regar una planta con una botella', 1, 'flower2'],
      ['Enviar un audio a una persona conocida', 0, 'bell'],
    ]));
  add('tic-choice', 'tested', 'Elegiste herramientas adecuadas para compartir o buscar información.',
    choose('¿Cómo verías y escucharías a un familiar que vive lejos?', 'window', 1, ['Con tijeras', 'Con una videollamada', 'Con una canasta']),
    choose('¿Para qué sirve una biblioteca digital?', 'monitor', 0, ['Para buscar y leer información', 'Para hacer correr un juguete', 'Para cortar hojas']));
  add('ocean', 'trained', 'Usaste ejemplos etiquetados y probaste el modelo con objetos nuevos.',
    { type: 'ocean', prompt: 'Dile al modelo qué objetos son peces y cuáles son residuos. Luego prueba con objetos nuevos.' });

  add('algo-order', 'organized', 'Ordenaste tareas cotidianas de principio a fin.',
    order('Ordena el lavado de dientes.', 'flag', 'Poner crema en el cepillo', 'Cepillarse', 'Enjuagarse', 'Guardar el cepillo'),
    order('Ordena la preparación de un sándwich.', 'basket', 'Poner una rebanada como base', 'Agregar el relleno', 'Cubrir con la otra rebanada', 'Servir'));
  add('morning', 'organized', 'Comprobaste el orden de una rutina.',
    order('Ordena una mañana en la que primero nos vestimos, luego comemos y al final salimos.', 'flag', 'Levantarse', 'Vestirse', 'Desayunar', 'Salir al colegio'));
  add('event-sort', 'classified', 'Identificaste las señales y las acciones del programa.',
    sort('Clasifica la frase según indique un evento o una acción.', ['Evento', 'Acción'], [
      ['Al pulsar Espacio', 0, 'keyboard'], ['Saltar', 1, 'robot'],
      ['Al recibir un mensaje', 0, 'bell'], ['Decir: ¡Hola!', 1, 'window'],
      ['Al hacer clic en la bandera', 0, 'flag'],
    ]));
  add('loop-definition', 'organized', 'Completaste la idea de repetición.',
    order('Ordena las partes de la definición.', 'rug', 'Un bucle', 'repite', 'una o varias acciones', 'según una cantidad o una condición.'));
  add('pattern-fill', 'tested', 'Completaste dos patrones de formas.',
    pattern(['●', '★', '●', '★', null, '★'], 1),
    pattern(['▲', '▲', '■', '▲', '▲', null], 2));
  add('pattern-words', 'organized', 'Explicaste cómo se construye un patrón.',
    order('Ordena la explicación.', 'rug', 'Un patrón', 'tiene una unidad', 'que se repite', 'en el mismo orden.'),
    pattern(['■', '●', '★', '■', null, '★'], 1));

  const counted = (prompt, art, outer, inner, action) => ({
    type: 'nested', prompt, art, expected: { outer, inner, action },
    actions: [['honey', 'Tomar miel'], ['observe', 'Observar estrella'], ['step', 'Avanzar']],
  });
  add('honey-jars', 'programmed', 'Los dos niveles permitieron revisar ambos tarros.',
    counted('Hay dos tarros, cada uno con tres cucharadas. Programa los grupos y la acción.', 'basket', 2, 3, 'honey'));
  add('stars', 'programmed', 'Programaste y contaste las estrellas de cada grupo.',
    counted('Observa dos grupos de tres estrellas.', 'rug', 2, 3, 'observe'),
    counted('Cambiamos el cielo: ahora hay tres grupos con dos estrellas en cada uno.', 'rug', 3, 2, 'observe'));
  add('until-choice', 'tested', 'Decidiste cuándo detenerte y cuándo avanzar.',
    choose('Rufo todavía no llegó al hueso y hay camino delante. ¿Qué hace?', 'capybara', 0, ['Avanza otra casilla', 'Termina el programa']),
    choose('Rufo llega al hueso. ¿Qué orden se ejecuta en la siguiente comprobación?', 'flag', 1, ['Dar otro paso', 'Salir del bucle']));
  add('jr-colors', 'classified', 'Relacionaste los colores de envío y recepción.',
    match('Une cada envío con su recepción.', 'bell', [
      ['Enviar rojo', 'Al recibir rojo'], ['Enviar azul', 'Al recibir azul'], ['Enviar verde', 'Al recibir verde'],
    ]));
  add('privacy', 'classified', 'Identificaste los datos que necesitan protección.',
    sort('Clasifica los ejemplos de un perfil imaginario.', ['Conviene proteger', 'Ejemplo general'], [
      ['Contraseña de la cuenta', 0, 'keyboard'], ['Me gustan los cuentos', 1, 'window'],
      ['Dirección de casa', 0, 'folder'], ['En el juego hay una nube', 1, 'monitor'], ['Foto privada de la familia', 0, 'ai'],
    ]));
  add('traffic', 'decided', 'Clasificaste cinco situaciones usando el semáforo.',
    sort('Verde: acordada. Amarillo: faltan pistas. Rojo: hay una señal de riesgo.', ['Verde', 'Amarillo', 'Rojo'], [
      ['Videollamada acordada con la abuela', 0, 'monitor'], ['Alguien nuevo entra al juego y no sabes quién es', 1, 'window'],
      ['Un perfil pide tu contraseña', 2, 'keyboard'], ['Tu profe abre la actividad que anunció', 0, 'flag'],
      ['Una persona desconocida pide una foto y que lo guardes en secreto', 2, 'bell'],
    ]));
  add('chat-change', 'decided', 'Revisaste tu decisión cuando cambió la situación.',
    choose('Estabas jugando con amigos. Entra alguien que no reconoces y pide tu dirección. ¿Qué haces?', null, 2, ['Doy la dirección', 'Le pido la suya primero', 'Pauso y pido ayuda'], 1));
  add('pressure', 'decided', 'Identificaste cuatro señales de engaño.',
    ...[
      ['Respóndeme ya, ahora, no tienes tiempo de pensar.', 0],
      ['Hazlo, pero que tu profe no se entere.', 1],
      ['Si fueras mi amigo, harías lo que te pido.', 2],
      ['Mándame una foto privada antes de seguir jugando.', 3],
    ].map(([text, answer]) => choose(`«${text}» ¿Qué señal observas?`, null, answer, ['Insistencia', 'Secreto', 'Culpa', 'Pedido de foto'], 2)));
  add('safety-plan', 'decided', 'Ordenaste el plan para pedir ayuda.',
    order('Elige qué hacer primero, después y al final.', 'bell', 'Detenerse y no responder', 'Buscar a un adulto de confianza', 'Contar lo sucedido'));
  add('safety-kit', 'decided', 'Identificaste la herramienta para cada situación.',
    match('Asocia las situaciones con las herramientas.', 'bell', [
      ['Lupa', 'Buscar pistas de identidad'], ['Alarma', 'Detectar un pedido de guardar un secreto'],
      ['Brújula', 'Elegir detenerse y pedir ayuda'],
    ]));
  add('kit-puzzle', 'assembled', 'Reuniste las herramientas y elegiste cómo pedir ayuda.', {
    type: 'kitPuzzle', prompt: 'Arma la lupa, la alarma y la brújula.',
    tools: [['magnifier', 'Lupa', 'Observa las pistas.'], ['alarm', 'Alarma', 'Detecta presión o secretos.'],
      ['compass', 'Brújula', 'Te ayuda a decidir y buscar apoyo.']],
    question: 'Alguien pide una foto privada y dice que guardes el secreto. ¿Qué haces?',
    answers: ['Mando la foto', 'Me detengo y busco ayuda', 'Respondo en secreto'], answer: 1,
  });

  const arrows = [
    ['r', 'Derecha', 'motion', { move: [1, 0] }], ['l', 'Izquierda', 'motion', { move: [-1, 0] }],
    ['u', 'Arriba', 'motion', { move: [0, -1] }], ['d', 'Abajo', 'motion', { move: [0, 1] }],
  ];
  const collect = ['collect', 'Recoger', 'action', { collect: 'item' }];
  const repeat = (count, action) => [`repeat-${count}-${action}`, `Repetir ${count}: avanzar${action ? ' y ' + action : ''}`, 'control',
    { move: [1, 0], count, collect: action ? 'item' : null }];
  const until = ['until', 'Repetir hasta llegar: avanzar', 'control', { move: [1, 0], until: true }];
  const inspect = (count, water = false) => ['inspect', `Repetir ${count}: avanzar, si hay recoger${water ? ', si está seca regar' : ''}`, 'control',
    { move: [1, 0], count, collect: 'item', water, optional: true }];
  const route = (prompt, art, options) => ({
    type: 'route', prompt, art, width: 5, height: 3, start: [0, 1], goal: [4, 1],
    walls: [], items: [], dry: [], palette: arrows, required: [], ...options,
  });
  const work = (prompt, art, items, options = {}) => route(prompt, art, {
    items, palette: [...arrows, collect], ...options,
  });
  add('beach', 'programmed', 'La playa quedó limpia y el personaje llegó a la meta.',
    work('Recoge dos residuos y llega a la bandera.', 'capybara', [[1, 0], [3, 0]], { walls: [[2, 1]], itemArt: 'Residuos' }),
    work('Limpia una segunda playa con otra ruta.', 'bee', [[1, 2], [3, 2]], { walls: [[1, 1], [3, 1]], itemArt: 'Residuos' }));
  add('robots', 'programmed', 'Recogiste las herramientas evitando las manchas.',
    work('Recoge las dos herramientas. Evita las manchas de aceite.', 'robot', [[1, 0], [3, 2]], { walls: [[2, 1]], itemArt: 'Herramientas' }));
  add('toys', 'programmed', 'La mascota encontró sus dos juguetes.',
    work('Recoge los juguetes evitando los charcos.', 'capybara', [[0, 2], [4, 2]], { walls: [[2, 2], [2, 1]], itemArt: 'Juguetes' }));
  add('trails', 'programmed', 'Comprobaste ambas rutas con las flechas que escribiste.',
    route('Lleva a la gallina hasta el maíz. Rodea la roca.', 'hen', {
      goal: [4, 0], walls: [[2, 1]], goalIcon: '🌽', reaction: '¡La gallina llegó al maíz!',
    }),
    work('El puma busca dos churrascos. Usa Recoger junto a cada uno y llega al refugio.', 'puma', [[2, 2], [4, 2]], {
      walls: [[2, 1]], itemArt: 'Churrasco', itemSprite: 'meal', goalIcon: '⛺', reaction: '¡El puma llegó al refugio con las dos porciones!',
    }));
  const repeatedRoute = (prompt, art, count, items = [], action = '') => {
    const command = repeat(count, action);
    return route(prompt, art, { width: count + 1, height: 1, start: [0, 0], goal: [count, 0], items,
      palette: [arrows[0], command, repeat(count === 3 ? 2 : 3, action)], required: [command[0]] });
  };
  add('telescope', 'programmed', 'El bucle repitió el avance y la reparación.',
    repeatedRoute('Avanza y repara un telescopio en cada casilla.', 'robot', 2, [[1, 0], [2, 0]], 'reparar'));
  add('banana', 'programmed', 'El mono llegó usando el bloque Repetir.',
    repeatedRoute('Elige cuántos avances necesita el mono.', 'monkey', 4));
  add('nectar', 'programmed', 'La abeja reunió todo el néctar del camino.',
    repeatedRoute('Repite avanzar y recoger néctar.', 'bee', 3, [[1, 0], [2, 0], [3, 0]], 'recoger'));
  add('salad', 'programmed', 'La huerta quedó recogida y lista para la ensalada.',
    repeatedRoute('Recoge una verdura al avanzar a cada casilla.', 'capybara', 4, [[1, 0], [2, 0], [3, 0], [4, 0]], 'recoger'));
  add('river', 'programmed', 'El personaje repitió el mismo grupo de acciones.',
    repeatedRoute('Recoge las fichas del sendero.', 'capybara', 2, [[1, 0], [2, 0]], 'recoger'));
  const conditionalRoute = (prompt, art, items, dry = []) => route(prompt, art, {
    height: 1, start: [0, 0], goal: [4, 0], items, dry,
    palette: [arrows[0], repeat(4, 'recoger'), inspect(4, !!dry.length)], required: ['inspect'],
  });
  add('farm-if', 'programmed', 'La regla recogió solo en las casillas que tenían maíz.',
    conditionalRoute('Necesitamos recoger maíz en dos casillas y pasar por las vacías.', 'capybara', [[2, 0], [4, 0]]));
  const whileSoil = ['while-soil', 'Repetir mientras haya tierra: retirar', 'control', { collect: 'soil', whileItem: true }];
  add('farm-while', 'programmed', 'El mismo programa retiró la tierra de ambas pilas y se detuvo al vaciarlas.',
    ...[2, 5].map(layers => route('Quita toda la tierra de la pila. Después avanza hasta la bandera.', 'capybara', {
      width: 2, height: 1, start: [0, 0], goal: [1, 0], items: Array.from({ length: layers }, () => [0, 0]),
      pile: true, blockLimit: 2, required: ['while-soil'],
      palette: [arrows[0], ['soil-once', 'Retirar una capa', 'action', { collect: 'soil' }],
        ['soil-three', 'Repetir 3: retirar tierra', 'control', { collect: 'soil', count: 3 }], whileSoil],
    })));
  add('bee-if', 'programmed', 'La abeja comprobó cada flor antes de recoger néctar.',
    conditionalRoute('Algunas flores están vacías. Usa una condición antes de recoger.', 'bee', [[1, 0], [3, 0]]));
  add('harvest', 'programmed', 'El programa recogió, regó y pasó de largo según cada casilla.',
    conditionalRoute('Recoge el maíz, riega la planta seca y pasa por los espacios vacíos.', 'capybara', [[1, 0], [4, 0]], [[3, 0]]));
  add('until', 'programmed', 'El mismo bucle se detuvo en rutas de distinta longitud.',
    ...[2, 4].map(length => route('Usa un solo bloque Repetir hasta llegar. La distancia puede cambiar.', 'capybara', {
      height: 1, start: [0, 0], goal: [length, 0], palette: [arrows[0], repeat(3, ''), until], required: ['until'],
    })));
  add('jr-route', 'programmed', 'Programaste una ruta para encontrarte con el segundo personaje.',
    route('Llega hasta el personaje que espera en la bandera. Hay más de una ruta.', 'capybara', { goal: [3, 0], walls: [[2, 1]] }));
  const contact = (goal, label, art = 'bee') => route('Lleva el personaje hasta la meta y observa su reacción al encontrarse.', art, { goal, reaction: label });
  add('jr-hit', 'programmed', 'Probaste reacciones diferentes al chocar.',
    contact([2, 1], 'La rana saltó al tocar la mariposa.'),
    contact([4, 0], 'La flor creció y mostró: ¡Ganaste!'));
  add('jr-contact', 'programmed', 'Comprobaste que la flor reacciona al ser tocada.',
    contact([3, 2], 'La flor creció al tocar la mariposa.'));
  const touch = ['touch', 'Al tocar', 'event'];
  const hide = ['hide', 'Ocultar mariposa', 'looks'];
  const home = ['home', 'Volver al inicio', 'motion'];
  const show = ['show', 'Mostrar mariposa', 'looks'];
  const hop = ['hop', 'Saltar y decir «Intenta otra vez»', 'motion'];
  const grow = ['grow', 'Hacer crecer la flor', 'looks'];
  const win = ['win', 'Decir «¡Ganaste!»', 'looks'];
  add('jr-collision-lab', 'programmed', 'Programaste y comprobaste el reinicio con la rana y la victoria con la flor.',
    { type: 'program', collision: 'frog', prompt: 'Al tocar a la rana, la mariposa se oculta, vuelve al inicio y aparece. La rana salta y da una pista.',
      expected: ['touch', 'hide', 'home', 'show', 'hop'], palette: [touch, show, hop, hide, home] },
    { type: 'program', collision: 'flower', prompt: 'Al tocar a la flor, haz que crezca y que anuncie la victoria.',
      expected: ['touch', 'grow', 'win'], palette: [win, touch, home, grow] });
  const signal = (prompt, art, target, response, type = 'mail') => ({ type: 'signal', prompt, art, target, response, signal: type });
  add('pet-events', 'programmed', 'Un evento activó la respuesta programada.',
    signal('Haz que la mascota salte cuando pulses Espacio.', 'capybara', 'space', 'La mascota hizo un salto.', 'keys'),
    signal('Haz que el personaje salude cuando pulses la tecla A.', 'robot', 'a', 'El personaje dijo: ¡Hola!', 'keys'));
  add('jr-mail', 'programmed', 'Dos mensajes coordinaron las respuestas de los personajes.',
    signal('El personaje oye el sobre rojo. Elige qué sobre enviar.', 'capybara', 'red', 'El personaje salió a buscar a su amiga.'),
    signal('La mariposa escucha el sobre azul para saludar.', 'bee', 'blue', 'La mariposa dijo: ¡Hola!'));
  add('jr-project', 'programmed', 'Probaste la colisión y el mensaje que cierra el juego.',
    contact([2, 0], 'Los personajes se encontraron. Ahora envía el mensaje de victoria.'),
    signal('El final se activa con un sobre verde. Envía el mensaje correcto.', 'robot', 'green', 'Los personajes dijeron: ¡Ganamos!'));
  add('jr-studio', 'created', 'Probaste el encuentro, el mensaje y la llegada a la meta en tu propio proyecto.', {
    type: 'studio', prompt: 'Programa dos personajes. Haz que se encuentren, envíen un mensaje y lleguen a la meta.',
  });
})();
