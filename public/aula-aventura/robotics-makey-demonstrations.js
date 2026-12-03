'use strict';
(() => {
  const { escape, art } = window.SecondGrade;
  const boardPhoto = 'assets/makey-makey-clasica-foto.jpg';
  const clipsPhoto = 'assets/pinzas-cocodrilo-foto.jpg';
  const boardCredit = '<a href="https://commons.wikimedia.org/wiki/File:Makey_Makey.jpg" target="_blank" rel="noopener">Padaguan</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>';
  const clipCredit = '<a href="https://commons.wikimedia.org/wiki/File:Jumper_Wires_with_Crocodile_Clips.jpg" target="_blank" rel="noopener">oomlout</a> · <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener">CC BY-SA 2.0</a>';
  const ports = [
    ['Flechas', 'La cruz de la placa tiene cuatro flechas. Cada una envía una tecla de dirección distinta al computador.', 45, 65],
    ['SPACE', 'La pinza blanca está en SPACE. Esta entrada actúa como la barra espaciadora.', 34, 49],
    ['CLICK', 'El círculo que está junto a SPACE corresponde a CLICK. Hace un clic como el botón izquierdo del mouse.', 28, 41],
    ['EARTH', 'La pinza amarilla está en EARTH. Llamamos Tierra a este punto del circuito de la placa.', 54, 51],
    ['USB', 'El cable rojo va al puerto USB y une la placa al computador.', 27, 71],
    ['Pinzas', 'La punta de metal agarra el contacto. Busca las pinzas que vienen con la placa.'],
  ];
  const photo = (src, alt, credit, marker = '') => `<figure class="robot-real-photo"><div><img src="${src}" alt="${alt}">${marker}</div><figcaption>${credit}</figcaption></figure>`;
  const projectPhotos = {
    carton: ['makey', 0, 'Cuadrado de cartón, regla, tijeras y papel aluminio'],
    crash: ['makey', 1, 'C.R.A.S.H. hecho con dos cubos y cuatro tiras de cartón'],
    tablero: ['makey', 2, 'Cuatro flechas de aluminio separadas y dos contactos para los pies'],
    pulsador: ['makey', 3, 'Dos bases de foami con círculos de aluminio y tiras hacia lados opuestos'],
    safari: ['creati', 0, 'Maqueta de sabana con cinco animales modelados en plastilina'],
    canasta: ['creati', 1, 'Cancha de cartón, dos contactos separados en el aro y pelota de aluminio'],
    piano: ['creati', 2, 'Base de cartón con seis tiras de aluminio separadas'],
    flip: ['creati', 3, 'Robot de cajas con cuatro flechas separadas en el pecho'],
  };

  function explore(root, { signal, store }) {
    root.innerHTML = `<div class="robot-workshop"><div class="robot-port-items" role="group" aria-label="Partes de la placa">
      ${ports.map(([name], index) => `<button type="button" data-port-look="${index}">${name}</button>`).join('')}
      </div><div data-port-photo></div><p class="robot-workshop-note" role="status"></p></div>`;
    const buttons = root.querySelectorAll('[data-port-look]');
    const media = root.querySelector('[data-port-photo]');
    const text = root.querySelector('[role=status]');
    function update(index) {
      const [name, detail, x, y] = ports[index];
      store.port = index;
      for (const button of buttons) button.setAttribute('aria-pressed', Number(button.dataset.portLook) === index);
      media.innerHTML = x === undefined
        ? photo(clipsPhoto, 'Cables de colores con pinzas cocodrilo', clipCredit)
        : photo(boardPhoto, 'Foto de la placa Makey Makey con cables conectados', boardCredit,
          `<span class="robot-photo-marker" style="--x:${x}%;--y:${y}%" aria-hidden="true"></span>`);
      text.textContent = name + '. ' + detail;
    }
    for (const button of buttons) button.addEventListener('click', () => update(Number(button.dataset.portLook)), { signal });
    update(store.port ?? 0);
  }

  function model(index) {
    return `<div class="robot-cardboard-model" role="img" aria-label="Diagrama de las cajas y tiras de cartón de C.R.A.S.H.">
      <span class="cardboard-head ${index >= 1 ? 'is-attached' : ''}">${index >= 3 ? '●　●' : 'Cabeza'}</span>
      <span class="cardboard-body">${index >= 3 ? 'CONTROL' : 'Cuerpo'}</span>
      ${index >= 2 ? '<span class="cardboard-arms"></span><span class="cardboard-legs"></span>' : ''}
      </div>`;
  }
  function arrowBoard(index) {
    const positions = ['←', '↑', '↓', '→'];
    return `<div class="robot-mando" role="img" aria-label="Diagrama de cartón de 20 por 20 centímetros con cuatro flechas de aluminio independientes y contactos en los pies">
      <div class="mando-surface"><span class="mando-size">20 × 20 cm</span>
      ${index > 0 ? positions.map(arrow => `<span class="mando-arrow">${arrow}</span>`).join('') : ''}
      </div>${index >= 2 ? `<div class="mando-feet"><span></span><span></span><strong>Aluminio bajo los pies</strong>${index >= 3 ? '<small>Con los cables a EARTH</small>' : ''}</div>` : ''}</div>`;
  }
  function switchDiagram(index) {
    return `<div class="robot-foam" role="img" aria-label="Diagrama de dos capas de foami, círculos de aluminio y dos tiras de contacto separadas">
      <div class="foam-sheet"><strong>10 × 10 cm</strong>${index > 0 ? '<span class="foam-foil"></span><span class="foam-strip"></span>' : ''}</div>
      <div class="foam-sheet"><strong>10 × 10 cm</strong>${index > 0 ? '<span class="foam-foil"></span><span class="foam-strip"></span>' : ''}</div>
      </div><div class="robot-diagram-caption">${index === 1 ? 'Tiras de 6 × 1 cm' : index === 2 ? 'Pega el borde, deja aire en el centro' : index >= 3 ? 'Una tira a SPACE · la otra a EARTH' : 'Dos cuadrados de foami'}</div>`;
  }
  function buildVisual(workshop, index) {
    const { visual: style, steps, wiring } = workshop;
    if (workshop.photo && index < Math.ceil(steps.length / 2)) {
      const { src, label } = workshop.photo;
      return `<figure class="rb2-project-photo"><img src="${escape(src)}" alt="${escape(workshop.title)}"><figcaption>${escape(label)}</figcaption></figure>`;
    }
    const modelPhoto = projectPhotos[steps[index][2]];
    if (modelPhoto) {
      const [sheet, cell, alt] = modelPhoto;
      return `<figure class="robot-project-photo"><div class="robot-project-sheet sheet-${sheet} cell-${cell}" role="img" aria-label="${escape(alt)}"></div>
        <figcaption>Imagen ilustrativa · ${escape(alt)}</figcaption></figure>`;
    }
    if (style === 'board') {
      return index === 2
        ? photo(clipsPhoto, 'Pinzas cocodrilo de metal recubiertas de colores', clipCredit)
        : photo(boardPhoto, 'Placa Makey Makey con pinzas en Earth y Space', boardCredit,
          index === 1 ? '<span class="robot-photo-marker" style="--x:27%;--y:71%" aria-hidden="true"></span>' :
            index === 3 ? '<span class="robot-photo-marker" style="--x:34%;--y:49%" aria-hidden="true"></span>' : '');
    }
    if (style === 'switch' && index === 2) return switchDiagram(index);
    if (style === 'arrows' && index < 3) return arrowBoard(index);
    if (style === 'model') return model(index);
    return `<div class="robot-wire-map"><h3>Conecta cada parte a su entrada</h3>
      <ul>${wiring.map(([input, from, to]) => `<li><kbd>${escape(input)}</kbd><span>${escape(from)}<small>${escape(to)}</small></span></li>`).join('')}</ul></div>`;
  }

  function build(root, { signal, store }, { workshop }) {
    const { steps, check } = workshop;
    root.innerHTML = `<div class="robot-workshop robot-build-flow">
      <div class="robot-build-steps" role="group" aria-label="Pasos del montaje">${steps.map(([title], index) =>
        `<button type="button" aria-label="${index+1}. ${escape(title)}" data-build-step="${index}">${index+1}</button>`).join('')}</div>
      <div class="robot-build-visual" data-build-visual></div>
      <div class="robot-build-instruction" aria-live="polite"><strong data-build-heading></strong><p data-build-line></p></div>
      <div class="robot-build-actions"><button type="button" data-build-back>← Anterior</button><button type="button" data-build-next>Siguiente →</button></div>
    </div>`;
    const buttons = root.querySelectorAll('[data-build-step]');
    const media = root.querySelector('[data-build-visual]');
    const heading = root.querySelector('[data-build-heading]');
    const line = root.querySelector('[data-build-line]');
    const back = root.querySelector('[data-build-back]');
    const next = root.querySelector('[data-build-next]');
    function update(index) {
      store.build = index;
      const finished = index === steps.length;
      for (const button of buttons) {
        const step = Number(button.dataset.buildStep);
        button.setAttribute('aria-pressed', step === index);
        button.classList.toggle('is-finished', step < index);
      }
      media.innerHTML = finished ? `<div class="robot-build-check">${art('cardbot')}<strong>Comprueba tu montaje</strong></div>` : buildVisual(workshop, index);
      heading.textContent = finished ? '¿Cómo sabemos si funcionó?' : steps[index][0];
      line.textContent = finished ? check : steps[index][1];
      back.disabled = index === 0;
      next.disabled = finished;
      next.textContent = index === steps.length - 1 ? 'Ver comprobación ✓' : 'Siguiente paso →';
    }
    for (const button of buttons) button.addEventListener('click', () => update(Number(button.dataset.buildStep)), { signal });
    back.addEventListener('click', () => update(store.build - 1), { signal });
    next.addEventListener('click', () => update(store.build + 1), { signal });
    update(store.build ?? 0);
  }
  function learnHabitats(root, { signal, store }) {
    const habitats = window.RoboticsFirstHabitats;
    root.innerHTML = `<section class="robot-workshop habitat-lesson">
      <div class="habitat-lesson-cards" role="group" aria-label="Seis hábitats">
        ${habitats.map(([id, name, description], index) => `<button type="button" data-learn-habitat="${index}" aria-pressed="false">
          ${art(id)}<strong>${escape(name)}</strong><span>${escape(description)}</span></button>`).join('')}
      </div>
      <p class="habitat-animal-example" role="status"></p>
    </section>`;
    const buttons = [...root.querySelectorAll('[data-learn-habitat]')];
    const example = root.querySelector('.habitat-animal-example');
    function select(index) {
      store.selectedHabitat = index;
      buttons.forEach((button, position) => button.setAttribute('aria-pressed', String(position === index)));
      const [, name, , animalArt, animal] = habitats[index];
      example.innerHTML = `${art(animalArt)}<span><strong>${escape(animal)}</strong><small>Ejemplo de un animal de este hábitat · ${escape(name)}</small></span>`;
    }
    buttons.forEach((button, index) => button.addEventListener('click', () => select(index), { signal }));
    select(store.selectedHabitat ?? 0);
  }

  function habitatSketch(root, context) {
    const { signal, store } = context;
    const cards = window.RoboticsFirstHabitats;
    store.rotation ??= 0;
    store.drawings ??= {};
    store.deck ??= window.SecondGrade.shuffle(cards.map((_, index) => index));
    function showWheel() {
      const card = cards[store.habitat];
      root.innerHTML = `<section class="robot-workshop habitat-workshop">
        <div class="habitat-wheel-dial" style="--rotation:${store.rotation}deg" aria-hidden="true"></div>
        <div class="habitat-wheel-result" aria-live="polite">${card ? `${art(card[0])}<div><h3>${card[1]}</h3><p>${card[2]}</p><small>Un animal de este lugar: ${card[4]}.</small></div>` :
          '<p>Gira para conocer el lugar donde vas a dibujar tu safari.</p>'}</div>
        <div class="robot-build-actions"><button type="button" data-spin-habitat>${card ? 'Girar otra vez' : 'Girar la ruleta'}</button>
        ${card ? '<button type="button" data-draw-habitat>Dibujar este paisaje</button>' : ''}</div>
        ${card ? '<details><summary>Ver los seis hábitats</summary><div class="habitat-reference">' +
            cards.map(([id, label, description]) => `<div>${art(id)}<span><strong>${label}</strong><small>${description}</small></span></div>`).join('') +
            '</div></details>' : ''}
      </section>`;
      root.querySelector('[data-spin-habitat]').addEventListener('click', () => {
        if (!store.deck.length) store.deck = window.SecondGrade.shuffle(cards.map((_, index) => index));
        store.habitat = store.deck.pop();
        store.rotation = 180 + 60 * store.habitat;
        showWheel();
        root.querySelector('[data-spin-habitat]').focus({ preventScroll: true });
      }, { signal });
      root.querySelector('[data-draw-habitat]')?.addEventListener('click', () => showDrawing(), { signal });
    }
    function showDrawing() {
      const [id, label] = cards[store.habitat];
      store.mode = 'drawing';
      root.innerHTML = `<div class="robot-workshop habitat-drawing"><div class="habitat-drawing-header">
        ${art(id)}<strong>Dibuja tu safari en ${label.toLowerCase()}</strong><button type="button" data-return-habitat>Volver a la ruleta</button>
        </div><div data-habitat-canvas></div></div>`;
      root.querySelector('[data-return-habitat]').addEventListener('click', () => {
        store.mode = 'wheel'; showWheel();
        root.querySelector('[data-draw-habitat]').focus({ preventScroll: true });
      }, { signal });
      const drawing = store.drawings[id] ??= {};
      window.AulaDrawingBoard.mount(root.querySelector('[data-habitat-canvas]'), { store: drawing, signal }, { filename: 'safari-' + id });
    }
    if (store.mode === 'drawing') showDrawing();
    else showWheel();
  }

  window.RoboticsFirstLessons = {
    render(step, root, context) {
      if (step.demo === 'robotics-sketch') window.AulaDrawingBoard.mount(root, context, step.demoProps);
      if (step.demo === 'robotics-habitats') learnHabitats(root, context);
      if (step.demo === 'robotics-habitat-sketch') habitatSketch(root, context);
      if (step.demo === 'robotics-photo') explore(root, context);
      if (step.demo === 'robotics-build') build(root, context, step.demoProps);
    },
  };
})();
