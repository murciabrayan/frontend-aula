'use strict';
(() => {
  const S = window.SecondGradeScenarios;
  const prefix = 'primero-ampliacion-';
  function add(id, message, ...rounds) {
    S.games[prefix + id] = { flag: 'checked', message, rounds, finishAfterLastRound: true };
  }
  add('edito-ficha', 'Escribiste una ficha y corregiste el espacio y el punto.', { type: 'primary-sheet', mode: 'edit' });
  add('archivo-ficha', 'Guardaste la ficha y la encontraste por su nombre.', { type: 'primary-sheet', mode: 'file' });
  add('piezas-carrito', 'El carrito tiene una base, dos ejes y cuatro ruedas.', { type: 'primary-cart', mode: 'build' });
  add('prueba-carrito', 'Cambiaste una sola cosa y comparaste los dos recorridos.', { type: 'primary-cart', mode: 'test' });
  add('mapa-cuerpo', 'Ubicaste las cuatro partes en la ilustración.', { type: 'primary-body' });

  const senses = [['vista', 'Vista'], ['oido', 'Oído'], ['tacto', 'Tacto'], ['olfato', 'Olfato'], ['gusto', 'Gusto']];
  const clue = (prompt, art, answer, ideas) => ({
    type: 'choice', prompt, art, answer, choices: ideas.map(id => senses.find(([key]) => key === id)),
  });
  add('veo-oigo-toco', 'Elegiste el sentido que aporta cada pista.',
    clue('El timbre suena. ¿Con qué sentido lo reconoces?', 'bell', 'oido', ['vista', 'oido', 'tacto']),
    clue('La tela se siente suave. ¿Con qué sentido lo notas?', 'paint', 'tacto', ['tacto', 'vista', 'oido']),
    clue('El lápiz es amarillo. ¿Con qué sentido reconoces el color?', 'magnifier', 'vista', ['oido', 'tacto', 'vista']));
  add('huelo-saboreo', 'Distinguiste olores de sabores en las tres situaciones.',
    clue('Al pasar por la panadería percibes el aroma del pan. ¿Qué sentido te da la pista?', 'basket', 'olfato', ['gusto', 'olfato']),
    clue('Al comer una uva notas que es dulce. ¿Qué sentido te da la pista?', 'flower2', 'gusto', ['olfato', 'gusto']),
    clue('Antes de comer una mandarina ya puedes percibir su aroma. ¿Con qué sentido?', 'magnifier', 'olfato', ['olfato', 'gusto']));
  add('pistas-sentidos', 'Usaste dos observaciones para comprobar tu respuesta.',
    { type: 'primary-detective', icon: 'bell', clues: [['Oído', 'Suena al moverlo.'], ['Vista', 'Brilla y tiene una pieza que cuelga dentro.']],
      choices: ['Una campana', 'Una hoja', 'Una goma'], answer: 0 },
    { type: 'primary-detective', icon: 'paint', clues: [['Tacto', 'Es suave y flexible.'], ['Vista', 'Tiene hilos que se cruzan.']],
      choices: ['Un vaso de plástico', 'Una tela', 'Una piedra'], answer: 1 });

  const courses = { activities: {}, rules: {} };
  const codes = { informatica: 'INF', robotica: 'ROB', biologia: 'BIO' };
  for (const unit of Object.values(window.PrimaryUnits)) {
    const contract = S.registerGradeActivities({ [unit.meta.slug]: unit }, 1, 'Primero', 1,
      { prefix: codes[unit.meta.subject], subject: unit.meta.subject });
    Object.assign(courses.activities, contract.activities);
    Object.assign(courses.rules, contract.rules);
  }
  window.PrimaryActivityContract = courses;
  if (!window.SecondGrade) return;

  const E = window.SecondGrade;
  const extensions = window.SecondGradeExtensions ||= {};
  const escape = E.escape;
  const textButton = (text, attribute, value, extra = '') =>
    '<button type="button" class="demo-button" ' + attribute + '="' + escape(value) + '" ' + extra + '>' + escape(text) + '</button>';
  const listen = (element, event, handler, signal) => element.addEventListener(event, handler, { signal });

  function sheet({ round, current, body, context, render, completeRound }) {
    const model = { title: 'Mi planta', line: 'La planta tiene hojas.' };
    if (current.done) {
      body.innerHTML = '<div class="primary-paper"><strong>' + model.title + '</strong><p>' + model.line + '</p></div>';
      return;
    }
    const edit = round.mode === 'edit';
    const fileNames = current.file ? ['Mi sol', current.file, 'Mis colores'].filter((name, i, list) => list.indexOf(name) === i) : [];
    body.innerHTML = '<div class="primary-lab primary-sheet"><div class="primary-paper"><span>' +
      (edit ? 'Modelo de lectura' : current.file ? 'Archivo guardado' : 'Ficha por guardar') +
      '</span><strong>' + model.title + '</strong><p>' + (edit ? 'La planta tiene <b>hojas.</b>' : model.line) +
      '</p></div><div>' + (current.file ?
        '<p class="g2-task">Abre <strong>' + escape(current.file) + '</strong> para leer tu ficha.</p><div class="primary-options">' +
        fileNames.map(name => textButton(name, 'data-open-sheet', name)).join('') + '</div>' :
        '<form class="primary-form">' + (edit ?
          '<label for="primary-title">Título<input id="primary-title" name="title" maxlength="25" autocomplete="off" value="' + escape(current.title || '') + '"></label>' +
          '<label for="primary-line">Texto<textarea id="primary-line" name="line" maxlength="60" rows="2" spellcheck="false">' +
          escape(current.line ?? 'La planta tienehojas') + '</textarea></label>' :
          '<label for="primary-file">Nombre del archivo<input id="primary-file" name="file" maxlength="30" autocomplete="off" placeholder="Mi planta"></label>' +
          '<label for="primary-folder">Carpeta<select id="primary-folder" name="folder"><option value="">Elige la carpeta</option><option value="drawings">Dibujos</option><option value="class">Fichas de clase</option></select></label>') +
        '<button type="submit" class="green-button">' + (edit ? 'Revisar ficha' : 'Guardar ficha') + '</button></form>') + '</div></div>';
    const form = body.querySelector('form');
    if (edit && form) listen(form, 'input', () => {
      current.title = form.elements.title.value;
      current.line = form.elements.line.value;
    }, context.signal);
    if (form) listen(form, 'submit', event => {
      event.preventDefault();
      if (edit) {
        current.title = form.elements.title.value.trim();
        current.line = form.elements.line.value.trim();
        if (current.title !== model.title || current.line !== model.line) {
          const titleCorrect = current.title === model.title;
          context.feedback(titleCorrect ? 'Busca un espacio antes de «hojas» y un punto al final.' : 'Lee el título del modelo. Comienza «Mi» con mayúscula.', 'retry');
          (titleCorrect ? form.elements.line : form.elements.title).focus();
          return;
        }
        completeRound('La ficha tiene un título y una frase que se puede leer.');
        return;
      }
      const file = form.elements.file.value.trim();
      if (!file || form.elements.folder.value !== 'class') {
        context.feedback(file ? 'Busca la carpeta Fichas de clase.' : 'Escribe un nombre que te ayude a encontrar la ficha.', 'retry');
        return;
      }
      current.file = file;
      context.feedback('La ficha está guardada. Ábrela por su nombre.');
      render();
    }, context.signal);
    body.querySelectorAll('[data-open-sheet]').forEach(button => listen(button, 'click', () => {
      if (button.dataset.openSheet !== current.file) {
        context.feedback('Ese es otro archivo. Compara el nombre con el que acabas de guardar.', 'retry');
        return;
      }
      completeRound('Abriste la ficha con el nombre que elegiste.');
    }, context.signal));
  }

  function cart({ round, current, body, context, render, completeRound }) {
    const steps = [['base', 'Chasis'], ['axes', 'Dos ejes'], ['wheels', 'Cuatro ruedas']];
    const built = round.mode === 'test' ? 3 : current.built || 0;
    const rolling = current.trial || (current.done && round.mode === 'build' ? 'clear' : '');
    const assembled = '<div class="primary-cart-board" data-trial="' + rolling + '" aria-label="Carrito visto desde arriba">' +
      '<div class="primary-track"><span>Salida</span></div><div class="primary-vehicle">' +
      (built > 0 ? '<span class="primary-cart-base"></span>' : '') +
      (built > 1 ? '<span class="primary-axle"></span><span class="primary-axle"></span>' : '') +
      (built > 2 ? '<i></i><i></i><i></i><i></i>' : '') + '</div></div>';
    let controls = '';
    if (round.mode === 'build') {
      controls = '<p class="g2-task">' + (built < 3 ? 'Agrega las piezas en el orden del montaje.' : 'El carrito está armado. Comprueba que rueda.') + '</p><div class="primary-options">' +
        [steps[2], steps[0], steps[1]].map(([id, label]) => textButton(label, 'data-cart-add', id,
          built >= 3 || steps.slice(0, built).some(([key]) => key === id) ? 'disabled' : '')).join('') +
        '</div><button class="green-button" type="button" data-cart-test ' + (built < 3 || current.done ? 'disabled' : '') + '>Probar carrito</button>';
    } else {
      const tested = current.tested || [];
      controls = '<p class="g2-task">Usa la misma salida en las dos pruebas.</p><div class="primary-options">' +
        textButton('Rueda que roza', 'data-try', 'rub', current.done ? 'disabled' : '') +
        textButton('Rueda con espacio', 'data-try', 'clear', current.done ? 'disabled' : '') +
        '</div><p class="primary-readout" role="status">' +
        (rolling ? rolling === 'rub' ? 'La rueda roza y el carrito se detiene pronto.' : 'La rueda gira libre y el carrito avanza más.' : 'Elige el primer ajuste.') +
        '</p><div class="primary-options">' + (tested.length === 2 ?
          textButton('Avanzó más con espacio', 'data-compare', 'clear', current.done ? 'disabled' : '') +
          textButton('Avanzó más cuando rozaba', 'data-compare', 'rub', current.done ? 'disabled' : '') : '') + '</div>';
    }
    body.innerHTML = '<div class="primary-lab">' + assembled + '<div class="primary-panel">' + controls + '</div></div>';
    body.querySelectorAll('[data-cart-add]').forEach(button => listen(button, 'click', () => {
      if (steps[built][0] !== button.dataset.cartAdd) {
        context.feedback('Primero agrega ' + ['el chasis', 'los dos ejes', 'las cuatro ruedas'][built] + '.', 'retry');
        return;
      }
      current.built = built + 1;
      render();
    }, context.signal));
    const test = body.querySelector('[data-cart-test]');
    if (test) listen(test, 'click', () => { current.trial = 'clear'; completeRound('Las ruedas giran sobre los dos ejes.'); }, context.signal);
    body.querySelectorAll('[data-try]').forEach(button => listen(button, 'click', () => {
      current.trial = button.dataset.try;
      current.tested = [...new Set([...(current.tested || []), current.trial])];
      render();
      body.querySelector('[data-try="' + current.trial + '"]').focus({ preventScroll: true });
    }, context.signal));
    body.querySelectorAll('[data-compare]').forEach(button => listen(button, 'click', () => {
      if (button.dataset.compare === 'clear') completeRound('Comparaste las distancias desde la misma salida.');
      else context.feedback('Mira dónde se detuvo el carrito en cada prueba y vuelve a elegir.', 'retry');
    }, context.signal));
  }

  const locations = [
    { id: 'head', label: 'Cabeza', spot: 'Parte alta', x: 49, y: 12 },
    { id: 'trunk', label: 'Tronco', spot: 'Centro del cuerpo', x: 49, y: 46 },
    { id: 'hands', label: 'Manos', spot: 'Al final del brazo', x: 17, y: 58 },
    { id: 'feet', label: 'Pies', spot: 'Al final de la pierna', x: 32, y: 93 },
  ];
  function bodyMap({ current, body, context, render, completeRound }) {
    const placed = current.placed ||= [];
    const dragType = 'text/plain';
    body.innerHTML = '<div class="primary-lab primary-body-lab"><div class="primary-body-map">' +
      '<img src="assets/biologia-cuerpo-primero-v1.webp" width="1024" height="1536" alt="Ilustración de un niño de pie, de frente, con las manos abiertas">' +
      locations.map((p, i) => '<button type="button" class="primary-body-point" style="--x:' + p.x + '%;--y:' + p.y +
        '%" data-point="' + p.id + '" aria-label="' + (placed.includes(p.id) ? p.label : p.spot) + '" ' +
        (placed.includes(p.id) ? 'data-placed disabled' : '') + '>' + (placed.includes(p.id) ? '✓' : String(i + 1)) + '</button>').join('') +
      '</div><div class="primary-panel"><p class="g2-task">Elige una tarjeta y colócala en el cuerpo.</p><div class="primary-options">' +
      ['feet', 'head', 'hands', 'trunk'].map(id => {
        const p = locations.find(point => point.id === id);
        return textButton(p.label + (placed.includes(id) ? ' ✓' : ''), 'data-body-card', id, placed.includes(id) ? 'disabled' :
          'draggable="true" aria-pressed="' + String(current.selected === id) + '"');
      }).join('') + '</div><p class="primary-readout" role="status">' + placed.length + ' de 4 partes ubicadas</p></div></div>';
    function place(id, target) {
      if (!id) { context.feedback('Primero elige una tarjeta.', 'retry'); return; }
      if (placed.includes(id) || placed.includes(target)) return;
      if (id !== target) { context.feedback('Mira el dibujo y busca otro punto para esa parte.', 'retry'); return; }
      placed.push(id);
      current.selected = '';
      if (placed.length === locations.length) completeRound('Colocaste cabeza, tronco, manos y pies.');
      else {
        context.feedback('Encontraste el lugar. Elige otra tarjeta.', 'correct');
        render();
        body.querySelector('[data-body-card]:not(:disabled)')?.focus({ preventScroll: true });
      }
    }
    body.querySelectorAll('[data-body-card]:not(:disabled)').forEach(button => {
      listen(button, 'click', () => {
        current.selected = button.dataset.bodyCard;
        body.querySelectorAll('[aria-pressed]').forEach(card => card.setAttribute('aria-pressed', String(card === button)));
      }, context.signal);
      listen(button, 'dragstart', event => {
        event.dataTransfer.setData(dragType, button.dataset.bodyCard);
        event.dataTransfer.effectAllowed = 'move';
      }, context.signal);
    });
    body.querySelectorAll('[data-point]:not(:disabled)').forEach(button => {
      listen(button, 'click', () => place(current.selected, button.dataset.point), context.signal);
      listen(button, 'dragover', event => { if (event.dataTransfer.types.includes(dragType)) event.preventDefault(); }, context.signal);
      listen(button, 'drop', event => {
        event.preventDefault();
        const id = event.dataTransfer.getData(dragType);
        if (locations.some(p => p.id === id)) place(id, button.dataset.point);
      }, context.signal);
    });
  }

  function detective({ round, current, body, context, render, completeRound }) {
    const seen = current.seen ||= [];
    body.innerHTML = '<div class="primary-lab"><div class="primary-mystery">' +
      (current.done ? E.art(round.icon) : '<span aria-hidden="true">?</span>') +
      '</div><div class="primary-panel"><p class="g2-task">Abre las dos pistas del objeto.</p><div class="primary-options">' +
      round.clues.map(([sense, info], i) => textButton(seen.includes(i) ? sense + '. ' + info : 'Pista del ' + sense.toLowerCase(), 'data-clue-open', i,
        seen.includes(i) ? 'disabled' : '')).join('') + '</div>' + (seen.length === 2 ?
      '<p class="g2-task">¿Qué objeto coincide con ambas pistas?</p><div class="primary-options">' +
      round.choices.map((name, i) => textButton(name, 'data-detective-answer', i, current.done ? 'disabled' : '')).join('') + '</div>' : '') +
      '</div></div>';
    body.querySelectorAll('[data-clue-open]').forEach(button => listen(button, 'click', () => {
      seen.push(Number(button.dataset.clueOpen));
      render();
      body.querySelector('[data-clue-open]:not(:disabled), [data-detective-answer]')?.focus({ preventScroll: true });
    }, context.signal));
    body.querySelectorAll('[data-detective-answer]').forEach(button => listen(button, 'click', () => {
      if (Number(button.dataset.detectiveAnswer) === round.answer) completeRound('El objeto coincide con las dos pistas.');
      else context.feedback('Lee las dos pistas juntas antes de volver a elegir.', 'retry');
    }, context.signal));
  }
  function bodyStudy(body, context) {
    body.innerHTML = '<div class="primary-lab primary-body-lab"><div class="primary-body-map">' +
      '<img src="assets/biologia-cuerpo-primero-v1.webp" width="1024" height="1536" alt="Mapa ilustrado de las partes del cuerpo">' +
      locations.map(p => '<button type="button" class="primary-body-point" style="--x:' + p.x + '%;--y:' + p.y + '%" ' +
        'data-see-body="' + p.id + '" aria-pressed="false" aria-label="' + p.label + '">+</button>').join('') +
      '</div><div class="primary-panel"><p class="g2-task">Toca un punto del dibujo para descubrir su nombre.</p>' +
      '<p class="primary-readout" data-body-readout role="status">Elige una parte.</p></div></div>';
    const facts = {
      head: 'Cabeza. En ella están los ojos, las orejas, la nariz y la boca.',
      trunk: 'Tronco. Es la parte central del cuerpo. De él salen los brazos y las piernas.',
      hands: 'Manos. Están al final de los brazos. Nos ayudan a sostener y sentir.',
      feet: 'Pies. Están al final de las piernas y nos ayudan a dar pasos.',
    };
    const points = body.querySelectorAll('[data-see-body]');
    points.forEach(point => listen(point, 'click', () => {
      points.forEach(other => other.setAttribute('aria-pressed', String(other === point)));
      body.querySelector('[data-body-readout]').textContent = facts[point.dataset.seeBody];
    }, context.signal));
  }
  window.PrimaryLessons = { render: bodyStudy };
  Object.assign(extensions, { 'primary-sheet': sheet, 'primary-cart': cart, 'primary-body': bodyMap, 'primary-detective': detective });
})();
