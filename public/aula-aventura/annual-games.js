'use strict';
(() => {
  const { units } = window.Annual;
  const scenarios = window.SecondGradeScenarios;
  const codes = { informatica: 'INF', robotica: 'ROB', biologia: 'BIO' };
  const activities = {}, rules = {};
  for (const unit of Object.values(units)) {
    const { meta, parts } = unit;
    for (const part of parts) {
      scenarios.games[part.steps.at(-1).game] = {
        flag: 'checked', message: part.offlineActivity.check, rounds: part.rounds, finishAfterLastRound: true,
      };
    }
    const contract = scenarios.registerGradeActivities([unit], Number(meta.gradeId), meta.grade, 1,
      { prefix: codes[meta.subject], subject: meta.subject });
    Object.assign(activities, contract.activities);
    Object.assign(rules, contract.rules);
  }
  window.AnnualActivityContract = { activities, rules };
  if (!window.SecondGrade) return;

  const { escape: e, art } = window.SecondGrade;
  const button = (key, value, label, options = '') =>
    '<button class="annual-tile" type="button" data-' + key + '="' + e(value) + '" ' + options + '>' + label + '</button>';
  const heading = round => document.getElementById('activity-instruction')?.textContent === round.instruction
    ? '' : '<p class="annual-task">' + e(round.instruction) + '</p>';
  const check = (text, attr, disabled = false) => '<button class="green-button" type="button" data-' + attr + (disabled ? ' disabled' : '') + '>' + e(text) + '</button>';
  const setup = (root, context, attr, listener) => root.querySelectorAll('[data-' + attr + ']').forEach(control =>
    control.addEventListener('click', () => listener(control.getAttribute('data-' + attr)), { signal: context.signal }));
  const pressed = value => value ? 'aria-pressed="true"' : 'aria-pressed="false"';
  const showFocus = (body, selector) => body.querySelector(selector)?.focus({ preventScroll: true });
  const retry = (context, feedback) => context.feedback(feedback, 'retry');
  const dragType = 'text/aula-curriculum-card';

  function withDrag(body, context, cards, targets, place) {
    body.querySelectorAll('[data-' + cards + ']:not(:disabled)').forEach(tile => {
      tile.draggable = true;
      tile.addEventListener('dragstart', event => {
        event.dataTransfer.setData(dragType, tile.getAttribute('data-' + cards));
        event.dataTransfer.effectAllowed = 'move';
      }, { signal: context.signal });
    });
    body.querySelectorAll('[data-' + targets + ']').forEach(target => {
      target.addEventListener('dragover', event => { if (event.dataTransfer.types.includes(dragType)) event.preventDefault(); }, { signal: context.signal });
      target.addEventListener('drop', event => {
        if (!event.dataTransfer.types.includes(dragType)) return;
        event.preventDefault();
        place(event.dataTransfer.getData(dragType), target.getAttribute('data-' + targets));
      }, { signal: context.signal });
    });
  }

  function sequence({ round, current, body, context, render, completeRound }) {
    const chosen = current.chosen ||= [];
    // Rotate the source order once so the list never gives away its solution.
    const bank = [...round.items.keys()].slice(1).reverse().concat(0);
    body.innerHTML = '<section class="annual-board">' + heading(round) + '<ol class="annual-timeline" aria-label="Tu recorrido">' +
      round.items.map((_, i) => '<li><span>' + (i + 1) + '</span>' + (chosen[i] === undefined ? 'Paso pendiente' :
        button('remove-step', i, e(round.items[chosen[i]]) + ' <span aria-hidden="true">×</span>', 'aria-label="Quitar paso ' + (i + 1) + '"')) + '</li>').join('') +
      '</ol><div class="annual-bank">' + bank.map(index => button('pick', index, e(round.items[index]), chosen.includes(index) || current.done ? 'disabled' : '')).join('') +
      '</div><div class="annual-actions">' + check('Quitar último', 'undo', !chosen.length || current.done) +
      check('Comprobar orden', 'verify', chosen.length !== round.items.length || current.done) + '</div></section>';
    setup(body, context, 'pick', index => { chosen.push(Number(index)); render(); showFocus(body, '[data-pick]:not(:disabled), [data-verify]:not(:disabled)'); });
    setup(body, context, 'undo', () => { chosen.pop(); render(); showFocus(body, '[data-undo]:not(:disabled), [data-pick]:not(:disabled)'); });
    setup(body, context, 'remove-step', index => {
      chosen.splice(Number(index), 1);
      render();
      showFocus(body, '[data-pick]:not(:disabled)');
    });
    setup(body, context, 'verify', () => {
      const mismatch = chosen.findIndex((number, index) => number !== index);
      if (mismatch >= 0) retry(context, 'Revisa el paso ' + (mismatch + 1) + '. ¿Qué tiene que ocurrir antes?');
      else completeRound('El recorrido tiene el orden correcto.');
    });
  }

  function sort({ round, current, body, context, render, completeRound }) {
    const placed = current.placed ||= [];
    const tiles = round.items.map(([label, , icon], index) => button('item', index,
      (icon ? art(icon, { decorative: true }) : '') + '<span>' + e(label) + '</span>',
      placed.includes(index) || current.done ? 'disabled' : pressed(current.selected === index)));
    body.innerHTML = '<section class="annual-board">' + heading(round) + '<div class="annual-bank">' + tiles.join('') +
      '</div><div class="annual-bins">' + round.groups.map((label, i) => button('bin', i, '<strong>' + e(label) + '</strong><small>' +
        placed.filter(index => round.items[index][1] === i).map(index => e(round.items[index][0])).join(' · ') + '</small>')).join('') +
      '</div><p class="annual-readout" role="status">' + placed.length + ' de ' + tiles.length + ' tarjetas ubicadas</p></section>';
    function place(raw, target) {
      if (raw === undefined) { retry(context, 'Elige una tarjeta y después su grupo.'); return; }
      const index = Number(raw);
      if (!round.items[index] || placed.includes(index)) return;
      if (round.items[index][1] !== Number(target)) {
        retry(context, '«' + round.items[index][0] + '» va en otro grupo. Compara su pista con los títulos.');
        return;
      }
      placed.push(index);
      delete current.selected;
      if (placed.length === tiles.length) { completeRound('Clasificaste las tarjetas por su característica.'); return; }
      context.feedback('Tarjeta ubicada. Sigue con otra.', 'correct');
      render();
      showFocus(body, '[data-item]:not(:disabled)');
    }
    setup(body, context, 'item', raw => {
      current.selected = Number(raw);
      body.querySelectorAll('[data-item]:not(:disabled)').forEach(tile => tile.setAttribute('aria-pressed', String(tile.dataset.item === raw)));
    });
    setup(body, context, 'bin', target => place(current.selected, target));
    withDrag(body, context, 'item', 'bin', place);
  }

  function decision({ round, current, body, context, completeRound }) {
    body.innerHTML = '<section class="annual-board">' + heading(round) + '<div class="annual-decisions">' +
      round.choices.map(([label], i) => button('decision', i, e(label), current.done ? 'disabled' : '')).join('') + '</div></section>';
    setup(body, context, 'decision', raw => {
      const index = Number(raw);
      const feedback = round.choices[index][1];
      if (index === round.answer) completeRound(feedback);
      else retry(context, feedback);
    });
  }

  function map({ round, current, body, context, render, completeRound }) {
    const placed = current.placed ||= [];
    const person = round.art === 'person';
    const diagram = person ? '<img src="assets/biologia-cuerpo-primero-v1.webp" alt="Figura humana de frente" width="1024" height="1536">' :
      art(round.art, { decorative: true });
    const marker = ([label, hint, x, y, icon], i) => '<button type="button" class="primary-body-point" style="--x:' + x + '%;--y:' + y +
      '%" data-place="' + i + '" aria-label="' + e(placed.includes(i) ? label : hint) + '" ' +
      (placed.includes(i) ? 'data-placed disabled' : '') + '>' + (placed.includes(i) ? (icon ? art(icon, { decorative: true }) : '✓') : i + 1) + '</button>';
    const tokens = [...round.points.keys()].slice(1).reverse().concat(0);
    body.innerHTML = '<section class="annual-board annual-map-board">' + heading(round) + '<div class="annual-map-layout"><div class="annual-map ' +
      (person ? 'annual-person' : '') + '">' + diagram + round.points.map(marker).join('') + '</div><div class="annual-map-info">' +
      tokens.map(i => {
        const [label, , , , icon] = round.points[i];
        return button('label', i, (icon ? art(icon, { decorative: true }) : '') + e(label), placed.includes(i) ? 'disabled' : pressed(current.selected === i));
      }).join('') + '<p class="annual-readout" role="status">' + placed.length + ' de ' + tokens.length + ' ubicadas</p></div></div></section>';
    function place(raw, target) {
      if (raw === undefined) { retry(context, 'Elige un nombre y toca su lugar en el dibujo.'); return; }
      const index = Number(raw);
      if (!round.points[index] || placed.includes(index)) return;
      if (index !== Number(target)) { retry(context, 'Léele el nombre a tu compañero y busquen en qué parte corresponde.'); return; }
      placed.push(index);
      delete current.selected;
      if (placed.length === tokens.length) { completeRound('Ubicaste todas las partes.'); return; }
      context.feedback('Ubicación correcta. Busca la siguiente.', 'correct');
      render();
      showFocus(body, '[data-label]:not(:disabled)');
    }
    setup(body, context, 'label', index => {
      current.selected = Number(index);
      body.querySelectorAll('[data-label]:not(:disabled)').forEach(tile => tile.setAttribute('aria-pressed', String(tile.dataset.label === index)));
    });
    setup(body, context, 'place', target => place(current.selected, target));
    withDrag(body, context, 'label', 'place', place);
  }

  const anatomyStyles = ([x, y, width, height]) =>
    '--anatomy-x:' + x + '%;--anatomy-y:' + y + '%;--anatomy-w:' + width + '%;--anatomy-h:' + height + '%';

  function anatomyImage(view, label) {
    return '<img class="anatomy-body" src="assets/' + e(view.art) + '.webp" alt="' + e(label) + '" width="380" height="545">';
  }

  function anatomyOrgan(organ, active = false) {
    return '<img class="anatomy-organ" src="' + e(window.Annual.artSource(organ.art)) + '" data-organ-image="' + e(organ.id) +
      '" alt="' + e(organ.name) + '"' + (active ? ' data-studied' : '') + ' style="' + anatomyStyles(organ.image) + '">';
  }

  function anatomy({ round, current, body, context, render, completeRound }) {
    const placed = current.placedOrgans ||= [];
    const viewId = current.anatomyView || 'front';
    const view = round.views[viewId];
    const selected = round.organs.find(organ => organ.id === current.selectedOrgan);
    const inView = round.organs.filter(organ => organ.view === viewId);
    const zoneMarkup = inView.flatMap(organ => placed.includes(organ.id) ? [] : organ.zones.map((zone, i) => {
      const [,,,, label] = zone;
      return '<button type="button" class="anatomy-zone" data-organ-target="' + e(organ.id) + '" data-zone="' + i +
        '" aria-label="' + e(label) + '" style="' + anatomyStyles(zone) + '"><span aria-hidden="true">+</span></button>';
    })).join('');
    const viewButtons = Object.entries(round.views).map(([key, item]) =>
      button('anatomy-view', key, e(item.label), pressed(key === viewId))).join('');

    body.innerHTML = '<section class="annual-board anatomy-activity">' + heading(round) +
      '<div class="anatomy-grid"><div class="anatomy-study"><div class="anatomy-view-switch" aria-label="Vista del cuerpo">' +
      (Object.keys(round.views).length > 1 ? viewButtons : '<span class="anatomy-view-label">' + e(view.label) + '</span>') +
      '</div><div class="anatomy-sides"><span>' + e(view.left) + '</span><span>' + e(view.right) + '</span></div>' +
      '<div class="anatomy-map" data-anatomy-diagram="' + viewId + '">' +
      anatomyImage(view, 'Torso humano ' + view.label.toLocaleLowerCase('es')) +
      inView.filter(organ => placed.includes(organ.id)).map(organ => anatomyOrgan(organ)).join('') + zoneMarkup +
      '</div></div><div class="anatomy-panel"><p class="annual-task">Elige un órgano</p><div class="anatomy-organ-list">' +
      [...round.organs].reverse().map(organ => button('organ', organ.id, art(organ.art) + '<span>' + e(organ.name) + '</span>' +
        (placed.includes(organ.id) ? '<span class="anatomy-tick" aria-hidden="true">✓</span>' : ''),
        placed.includes(organ.id) ? 'disabled' : pressed(selected?.id === organ.id))).join('') +
      '</div><div class="anatomy-progress"><p class="annual-readout" role="status">' + placed.length + ' de ' + round.organs.length +
      ' ubicados</p>' + button('anatomy-hint', 'show', 'Ver pista', selected ? '' : 'disabled') +
      '</div><p class="anatomy-hint" role="status"' + (selected && current.showClue ? '' : ' hidden') + '>' +
      (selected && current.showClue ? e(selected.clue) : '') + '</p></div></div></section>';

    function place(id, target) {
      const organ = round.organs.find(item => item.id === id);
      if (!organ) { retry(context, 'Elige la tarjeta de un órgano y luego toca una zona punteada.'); return; }
      if (placed.includes(id)) return;
      if (id !== target) { retry(context, organ.clue); return; }
      placed.push(id);
      delete current.selectedOrgan;
      current.showClue = false;
      render();
      context.feedback(organ.fact, 'correct');
      if (placed.length !== round.organs.length) {
        showFocus(body, '[data-organ]:not(:disabled)');
        return;
      }
      const finish = () => completeRound('Ubicaste los órganos en su zona y en la vista que corresponde.');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
      const timer = setTimeout(finish, 420);
      context.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
    }

    setup(body, context, 'organ', id => {
      current.selectedOrgan = id;
      current.showClue = false;
      body.querySelectorAll('[data-organ]').forEach(tile => {
        if (!tile.disabled) tile.setAttribute('aria-pressed', String(tile.dataset.organ === id));
      });
      body.querySelector('.anatomy-hint').hidden = true;
      body.querySelector('[data-anatomy-hint]').disabled = false;
    });
    setup(body, context, 'anatomy-view', id => {
      current.anatomyView = id;
      render();
      showFocus(body, '[data-anatomy-view="' + id + '"]');
    });
    setup(body, context, 'anatomy-hint', () => {
      const organ = round.organs.find(item => item.id === current.selectedOrgan);
      if (!organ) return;
      current.showClue = true;
      const clue = body.querySelector('.anatomy-hint');
      clue.textContent = organ.clue;
      clue.hidden = false;
    });
    setup(body, context, 'organ-target', target => place(current.selectedOrgan, target));
    withDrag(body, context, 'organ', 'organ-target', place);
    const board = body.querySelector('[data-anatomy-diagram]');
    board.addEventListener('dragover', event => {
      if (event.dataTransfer.types.includes(dragType)) event.preventDefault();
    }, { signal: context.signal });
    board.addEventListener('drop', event => {
      if (event.defaultPrevented || !event.dataTransfer.types.includes(dragType)) return;
      event.preventDefault();
      place(event.dataTransfer.getData(dragType), '');
    }, { signal: context.signal });
  }

  window.AnnualAnatomy = {
    renderStudy(root, content, context) {
      const viewId = context.store.anatomyView || 'front';
      const view = content.views[viewId];
      const visible = content.organs.filter(organ => organ.view === viewId);
      const active = visible.find(organ => organ.id === context.store.organId) || visible[0];
      root.innerHTML = '<div class="anatomy-grid anatomy-guide"><div class="anatomy-study"><div class="anatomy-view-switch">' +
        Object.keys(content.views).map(id => button('anatomy-study-view', id, e(content.views[id].label), pressed(id === viewId))).join('') +
        '</div><div class="anatomy-sides"><span>' + e(view.left) + '</span><span>' + e(view.right) + '</span></div>' +
        '<div class="anatomy-map">' + anatomyImage(view, 'Torso humano ' + view.label.toLocaleLowerCase('es')) +
        visible.map(organ => anatomyOrgan(organ, organ.id === active.id)).join('') + '</div></div><div class="anatomy-panel"><p class="annual-task">¿Dónde está cada órgano?</p>' +
        '<div class="anatomy-organ-list">' + visible.map(organ =>
          button('anatomy-study-organ', organ.id, art(organ.art) + e(organ.name), pressed(active.id === organ.id))).join('') +
        '</div><p class="annual-readout" role="status">' + e(active.fact) + '</p></div></div>';
      const repaint = (attr, key, id) => {
        context.store[key] = id;
        this.renderStudy(root, content, context);
        showFocus(root, '[data-' + attr + '="' + id + '"]');
      };
      setup(root, context, 'anatomy-study-view', id => repaint('anatomy-study-view', 'anatomyView', id));
      setup(root, context, 'anatomy-study-organ', id => repaint('anatomy-study-organ', 'organId', id));
    },
  };

  function circuitModel(index) {
    const state = ['', 'open', 'closed', 'broken'][Number.isInteger(index) ? index + 1 : 0];
    const message = { '': 'Selecciona una prueba.', open: 'Interruptor abierto. Luz apagada.',
      closed: 'Camino cerrado. Luz encendida.', broken: 'Contacto separado. Luz apagada.' }[state];
    return '<figure class="circuit-model" data-circuit-state="' + state + '">' +
      '<div class="circuit-path" aria-hidden="true"><span class="circuit-top start"></span><span class="circuit-top end"></span>' +
      '<span class="circuit-door"></span><span class="circuit-right top"></span><span class="circuit-right bottom"></span>' +
      '<span class="circuit-gap"></span><span class="circuit-floor"></span><span class="circuit-left"></span>' +
      '<span class="circuit-switch-name">Interruptor</span><span class="circuit-battery">Pila</span><span class="circuit-bulb">Luz</span></div>' +
      '<figcaption>' + e(message) + '</figcaption></figure>';
  }

  function lab({ round, current, body, context, render, completeRound }) {
    const results = current.results ||= [];
    const done = results.length === round.values.length;
    const data = round.results;
    const range = round.scale;
    const bar = value => range ? '<span aria-hidden="true" class="annual-result-fill" style="--result:' + (value / range.max * 100) + '%"></span>' : '';
    body.innerHTML = '<section class="annual-board">' + heading(round) + '<div class="annual-lab"><div class="annual-lab-art">' + (round.art === 'annual-circuit' ? circuitModel(current.lastTrial) : art(round.art)) +
      '</div><div><p class="annual-lab-key">' + e(round.label) + '</p><div class="annual-bank">' + round.values.map((label, i) =>
        button('trial', i, e(label), results.includes(i) ? 'disabled' : '')).join('') + '</div>' +
      '<table class="annual-results"><thead><tr><th>Prueba</th><th>Resultado del modelo</th></tr></thead><tbody>' +
      round.values.map((label, i) => '<tr><th scope="row">' + e(label) + '</th><td>' +
        (results.includes(i) ? bar(data[i][0]) + e(data[i][1]) : 'Por probar') +
        '</td></tr>').join('') + '</tbody></table>' + (range ? '<p class="annual-scale">Escala de las barras: 0 a ' + e(range.max) + ' ' + e(range.unit) + '.</p>' : '') + '</div></div>' +
      (done ? '<p class="annual-task">Elige el resultado que cumple la consigna.</p><div class="annual-bank">' +
        round.values.map((label, i) => button('interpret', i, e(label), current.done ? 'disabled' : '')).join('') + '</div>' : '') + '</section>';
    setup(body, context, 'trial', raw => {
      const index = Number(raw);
      results.push(index);
      current.lastTrial = index;
      context.feedback('Resultado registrado. ' + data[index][1], 'correct');
      render();
      showFocus(body, '[data-trial]:not(:disabled), [data-interpret]');
    });
    setup(body, context, 'interpret', raw => {
      if (Number(raw) !== round.goal) retry(context, 'Usa los resultados de la tabla para comparar las pruebas.');
      else completeRound('Elegiste la respuesta que respalda la tabla.');
    });
  }

  function readProgram(source, mode) {
    const lines = source.replace(/\r\n/g, '\n').replace(/^\n+|\n+$/g, '').split('\n');
    if (mode === 'formula') {
      const match = lines[0]?.match(/^resultado[ \t]*=[ \t]*(valor|-?(?:0|[1-9]\d{0,2}))[ \t]*([+*-])[ \t]*(valor|-?(?:0|[1-9]\d{0,2}))[ \t]*$/);
      if (!match || lines.length !== 1) return null;
      const operator = { '+': (a,b) => a + b, '-': (a,b) => a - b, '*': (a,b) => a * b }[match[2]];
      const operand = (token, value) => token === 'valor' ? value : Number(token);
      return value => operator(operand(match[1], value), operand(match[3], value));
    }
    const first = lines[0]?.match(/^if[ \t]+valor[ \t]*(<=|>=|==|<|>)[ \t]*(0|[1-9]\d{0,2})[ \t]*:[ \t]*$/);
    const assignment = /^[ \t]+accion[ \t]*=[ \t]*(["'])(avanzar|detener|encender|apagar|avisar|esperar)\1[ \t]*$/;
    const yes = lines[1]?.match(assignment);
    const no = lines[3]?.match(assignment);
    if (!first || !yes || !no || lines.length !== 4 || !/^else[ \t]*:[ \t]*$/.test(lines[2])) return null;
    const compare = { '<': (a,b) => a < b, '<=': (a,b) => a <= b, '>': (a,b) => a > b, '>=': (a,b) => a >= b, '==': (a,b) => a === b }[first[1]];
    return value => compare(value, Number(first[2])) ? yes[2] : no[2];
  }

  function program({ round, current, body, context, completeRound }) {
    const source = current.source ??= round.starter;
    body.innerHTML = '<section class="annual-board">' + heading(round) + '<div class="annual-code"><div><label for="annual-program">Código de la prueba</label>' +
      '<textarea id="annual-program" spellcheck="false" maxlength="200" rows="5">' + e(source) + '</textarea>' +
      check('Ejecutar pruebas', 'run', current.done) + '</div><div><table class="annual-results"><thead><tr><th>Entrada</th><th>Esperado</th><th>Salió</th></tr></thead><tbody>' +
      round.cases.map(([value, expected]) => '<tr><td>' + value + '</td><td>' + e(expected) + '</td><td>—</td></tr>').join('') +
      '</tbody></table></div></div>' + (round.art ? '<div class="annual-code-track" data-code-track aria-label="Pista del rover">' + art(round.art) + '<span data-code-status role="status">Ejecuta el código para ver el movimiento.</span></div>' : '') + '</section>';
    const editor = body.querySelector('textarea');
    editor.addEventListener('input', () => { current.source = editor.value; }, { signal: context.signal });
    setup(body, context, 'run', async () => {
      const execute = readProgram(editor.value, round.mode);
      if (!execute) { retry(context, 'Revisa el formato de la línea, los signos y la sangría del ejemplo.'); return; }
      const outputs = round.cases.map(([value]) => execute(value));
      body.querySelectorAll('tbody tr').forEach((row, i) => { row.lastElementChild.textContent = outputs[i]; });
      const firstError = outputs.findIndex((value, i) => value !== round.cases[i][1]);
      const track = body.querySelector('[data-code-track]');
      if (track) {
        const index = firstError >= 0 ? firstError : Math.max(0, outputs.indexOf('avanzar'));
        track.querySelector('[data-code-status]').textContent = 'Con ' + round.cases[index][0] + ' cm: ' + outputs[index] + '.';
        track.dataset.motion = outputs[index];
        const runButton = body.querySelector('[data-run]');
        runButton.disabled = true;
        const rover = track.querySelector('img');
        const animation = !matchMedia('(prefers-reduced-motion: reduce)').matches && outputs[index] === 'avanzar' &&
          rover.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(65px)' }], { duration: 660, fill: 'forwards' });
        if (animation) await animation.finished;
        if (context.signal.aborted) return;
        runButton.disabled = false;
      }
      if (firstError >= 0) retry(context, 'Revisa la primera fila donde «Salió» difiere de «Esperado».');
      else completeRound('Ejecutaste el código y coincidieron todos los casos.');
    });
  }

  function pixels({ round, current, body, context, render, completeRound }) {
    const width = round.model[0].length;
    const model = round.model.join('');
    const cells = current.cells ??= Array.from(model, () => '.');
    const coords = i => 'Fila ' + (Math.floor(i / width) + 1) + ', columna ' + (i % width + 1);
    const tiles = '<div class="annual-pixel-grid" style="--cells:' + width + '">' + cells.map((value, i) =>
      '<button type="button" data-pixel="' + i + '" class="annual-pixel" data-ink="' + value +
      '" aria-label="' + coords(i) + (value === 'g' ? ', verde' : ', vacía') + '"></button>').join('') + '</div>';
    body.innerHTML = '<section class="annual-board">' + heading(round) + '<div class="annual-pixel-layout"><div><p class="annual-task">Modelo</p>' +
      '<div class="annual-pixel-grid" style="--cells:' + width + '" role="img" aria-label="Flecha verde hacia arriba">' +
      [...model].map(value => '<span class="annual-pixel" data-ink="' + value + '"></span>').join('') + '</div></div><div><p class="annual-task">Tu dibujo</p>' +
      tiles + '</div></div><div class="annual-actions">' + button('pen', 'g', 'Verde', pressed(current.ink !== '.')) +
      button('pen', '.', 'Borrador', pressed(current.ink === '.')) + check('Comprobar dibujo', 'check-pixels') + '</div></section>';
    setup(body, context, 'pen', ink => {
      current.ink = ink;
      body.querySelectorAll('[data-pen]').forEach(tile => tile.setAttribute('aria-pressed', String(tile.dataset.pen === ink)));
    });
    setup(body, context, 'pixel', raw => {
      const i = Number(raw);
      cells[i] = current.ink || 'g';
      const tile = body.querySelector('[data-pixel="' + i + '"]');
      tile.dataset.ink = cells[i];
      tile.setAttribute('aria-label', coords(i) + (cells[i] === 'g' ? ', verde' : ', vacía'));
    });
    setup(body, context, 'check-pixels', () => {
      const mismatch = cells.findIndex((value, index) => value !== model[index]);
      if (mismatch < 0) { completeRound('El dibujo coincide con las 25 casillas del modelo.'); return; }
      retry(context, coords(mismatch) + '. Compara esa casilla con la misma posición en el modelo.');
      showFocus(body, '[data-pixel="' + mismatch + '"]');
    });
  }

  function formula({ round, current, body, context, completeRound }) {
    const expression = current.expression ??= round.starter;
    body.innerHTML = '<section class="annual-board">' + heading(round) + '<div class="annual-code"><div><label for="annual-formula">' +
      'Fórmula del total</label><input id="annual-formula" type="text" spellcheck="false" autocomplete="off" maxlength="25" value="' +
      e(expression) + '">' + check('Recalcular', 'evaluate') + '</div><table class="annual-results"><thead><tr><th>A1</th><th>A2</th><th>Total</th><th>Esperado</th></tr>' +
      '</thead><tbody>' + round.inputs.map(([a, b], i) => '<tr><td>' + a + '</td><td>' + b + '</td><td data-total>—</td><td>' + round.expected[i] + '</td></tr>').join('') +
      '</tbody></table></div></section>';
    const editor = body.querySelector('input');
    editor.addEventListener('input', () => { current.expression = editor.value; }, { signal: context.signal });
    setup(body, context, 'evaluate', () => {
      const source = editor.value.toUpperCase().replace(/\s/g, '');
      const parts = /^(?:=SUMA\(A1:A2\)|=SUM\(A1:A2\))$/.test(source) ? [source, 'A1', '+', 'A2'] : source.match(/^=(A[12])([+*-])(A[12])$/);
      if (!parts) { retry(context, 'Empieza con «=» y revisa que uses las dos referencias A1 y A2.'); return; }
      const operator = { '+': (x,y) => x+y, '-': (x,y) => x-y, '*': (x,y) => x*y }[parts[2]];
      const outputs = round.inputs.map(row => operator(row[Number(parts[1][1]) - 1], row[Number(parts[3][1]) - 1]));
      body.querySelectorAll('[data-total]').forEach((cell, i) => { cell.textContent = outputs[i]; });
      if (outputs.some((value, i) => value !== round.expected[i])) retry(context, 'Revisa la operación para que coincidan los tres totales.');
      else completeRound('La fórmula se recalcula correctamente con las tres entradas.');
    });
  }

  Object.assign(window.SecondGradeExtensions ||= {}, {
    'annual-sequence': sequence, 'annual-sort': sort, 'annual-decision': decision,
    'annual-map': map, 'annual-anatomy': anatomy, 'annual-lab': lab, 'annual-code': program, 'annual-pixels': pixels, 'annual-formula': formula,
  });
})();
