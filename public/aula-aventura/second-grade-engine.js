'use strict';
(() => {
  let ready;
  const hardware = ['monitor', 'keyboard', 'mouse', 'tower', 'cpu', 'ram', 'drive', 'motherboard', 'folder', 'paint', 'window', 'ai'];
  const programming = ['flag', 'bell', 'robot', 'button', 'bee', 'flower2', 'monkey', 'banana', 'capybara', 'rug', 'gate', 'basket', 'fish'];
  const classroom = ['puma', 'hen', 'meal', 'magnifier', 'alarm', 'compass'];
  const fifth = window.FifthGradeSprites || (window.RoboticsFirstClasses ? ['astronaut', 'lander'] : []);
  const robotics = window.RoboticsFirstSprites;
  const nature = robotics ? [...window.RoboticsFirstHabitats.map(([id]) => id), 'rhino', 'giraffe', 'buffalo', 'camel', 'polar-bear', 'mountain-goat'] : [];
  const labels = {
    monitor: 'monitor', keyboard: 'teclado', mouse: 'mouse', tower: 'torre', cpu: 'procesador', ram: 'memoria RAM', drive: 'unidad de almacenamiento', motherboard: 'tarjeta principal',
    folder: 'carpeta', paint: 'herramienta de dibujo', window: 'ventana de programa', ai: 'asistente de inteligencia artificial', flag: 'bandera verde', bell: 'campana', robot: 'robot de juguete', button: 'botón', bee: 'abeja', flower2: 'flor', monkey: 'mono', banana: 'banana', capybara: 'capibara', rug: 'tapiz', gate: 'puerta con sensor', basket: 'canasta de cosecha',
    puma: 'puma del bosque', hen: 'gallina', meal: 'churrascos', magnifier: 'lupa', alarm: 'alarma', compass: 'brújula',
    rocket: 'cohete', planet: 'planeta', 'toucan-up': 'tucán con alas arriba', 'toucan-down': 'tucán con alas abajo',
    cat: 'gato', dog: 'perro', beetle: 'escarabajo', butterfly: 'mariposa', ghost: 'fantasma', apple: 'manzana', balloon: 'globo', can: 'lata', fish: 'pez',
    astronaut: 'tripulante', lander: 'nave', hummingbird: 'colibrí con alas arriba', 'hummingbird-low': 'colibrí con alas abajo',
    pear: 'pera', rover: 'rover', spotlight: 'foco del teatro', jar: 'frasco de vidrio',
    cardbot: 'robot de cartón', 'battery-pack': 'batería', 'clip-lead': 'cable con pinza', 'foil-pad': 'botón de aluminio',
    lion: 'león', elephant: 'elefante', zebra: 'cebra', parrot: 'guacamaya',
    basketball: 'pelota', hoop: 'aro de baloncesto', 'foil-piano': 'piano de aluminio', boxbot: 'robot de cajas',
    sabana: 'sabana', selva: 'selva', desierto: 'desierto', humedal: 'humedal', tundra: 'tundra', montana: 'montaña',
    rhino: 'rinoceronte', giraffe: 'jirafa', buffalo: 'búfalo', camel: 'camello', 'polar-bear': 'oso polar', 'mountain-goat': 'cabra montés',
  };
  const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const shuffle = values => [...values].sort(() => Math.random() - 0.5);
  function art(id, options = {}) {
    const image = window.Annual?.artSource(id);
    if (image) return `<img class="annual-art" src="${escape(image)}" alt="">`;
    const atlas = hardware.includes(id) ? 'hardware' : programming.includes(id) ? 'programming' :
      classroom.includes(id) ? 'classroom' : (window.FourthGradeSprites?.includes(id) || (robotics && id === 'apple')) ? 'fourth' :
        (fifth.includes(id) || (robotics && id === 'pear')) ? 'fifth' : robotics?.includes(id) ? 'robotics' :
          nature.includes(id) ? 'nature' : '';
    if (!atlas) return `<span class="g2-symbol" aria-hidden="true">${escape(options.symbol || '◆')}</span>`;
    return `<span class="g2-art g2-${atlas}-${id}" role="img" aria-label="${escape(labels[id] || id)}"></span>`;
  }
  function trustScene(index) { return `<span class="g2-trust-scene g2-trust-scene-${index}" role="img" aria-label="Historia ficticia de confianza digital ${index + 1}"></span>`; }
  function loadImage(src) { return new Promise((resolve, reject) => { const image = new Image(); image.onload = resolve; image.onerror = () => reject(new Error(`No se pudo cargar ${src}`)); image.src = src; }); }
  function block(label, kind = 'action', options = {}) {
    const tag = options.button ? 'button' : 'span';
    return `<${tag} ${options.button ? 'type="button"' : ''} class="g2-block is-${kind} ${options.selected ? 'is-selected' : ''}" ${options.value !== undefined ? `data-block="${escape(options.value)}"` : ''}>${escape(label)}</${tag}>`;
  }
  function sequence(values, options = {}) {
    return `<div class="g2-sequence" role="list">${values.map((value, index) => block(options.labels?.[value] || value, options.kinds?.[value] || 'action', { button: options.button, value, selected: options.selected === index })).join('')}</div>`;
  }
  function badge(number, label) { return `<span class="g2-step-badge"><strong>${number}</strong>${escape(label)}</span>`; }
  function classArt(primary, secondary) { return `<span class="g2-catalog-art">${art(primary)}${art(secondary)}</span>`; }
  window.SecondGrade = {
    art, trustScene, block, sequence, badge, classArt, escape, shuffle, labels,
    ready: () => ready ??= Promise.all([
      loadImage('assets/second-grade-hardware-v1.png'),
      loadImage('assets/second-grade-programming-v1.png'),
      loadImage('assets/second-grade-trust-v1.png'),
      loadImage('assets/second-grade-classroom-v2.png'),
      ...(window.FourthGradeSprites ? [loadImage('assets/fourth-grade-sprites-v1.png')] : []),
      ...(fifth.length ? [loadImage('assets/fifth-grade-sprites-v2.png')] : []),
      ...(robotics ? [loadImage('assets/robotics-first-sprites-v1.png')] : []),
    ]).catch(error => { ready = null; throw error; }),
  };
})();
