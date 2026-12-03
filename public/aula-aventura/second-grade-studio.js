'use strict';
(() => {
  const E = window.SecondGrade;
  const format = 'aula-juego-1';
  const columns = 5, rows = 3;
  const backgrounds = { meadow: 'Pradera', woods: 'Bosque', courtyard: 'Patio' };
  const characters = { puma: 'Puma', hen: 'Gallina', robot: 'Robot', bee: 'Abeja', capybara: 'Capibara' };
  const events = { start: 'Al pulsar la bandera', touch: 'Al tocar al otro', red: 'Al recibir rojo', blue: 'Al recibir azul', green: 'Al recibir verde' };
  const moves = { left: [-1, 0], up: [0, -1], down: [0, 1], right: [1, 0] };
  const commands = {
    left: '← Izquierda', up: '↑ Arriba', down: '↓ Abajo', right: '→ Derecha',
    say: 'Decir mi frase', 'send-red': 'Enviar rojo', 'send-blue': 'Enviar azul', 'send-green': 'Enviar verde',
  };
  const metrics = { goal: 'El personaje 1 llegó a la meta', touch: 'Un encuentro activó una regla', message: 'Un sobre activó una respuesta' };
  const validPosition = value => Array.isArray(value) && value.length === 2 && value.every(Number.isInteger)
    && value[0] >= 0 && value[0] < columns && value[1] >= 0 && value[1] < rows;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const text = (value, limit) => typeof value === 'string' ? value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, limit) : '';
  const named = (collection, key) => typeof key === 'string' && Object.hasOwn(collection, key);

  function freshProject() {
    const character = (art, x, speech) => ({ art, position: [x, 1], speech, rules: {} });
    return { format, title: 'Mi primer juego', background: 'meadow', goal: [4, 1],
      actors: [character('puma', 0, '¡Mensaje recibido!'), character('hen', 2, '¡Hola!')] };
  }

  function readProject(value) {
    if (value?.format !== format || !named(backgrounds, value.background) || !validPosition(value.goal)
      || !Array.isArray(value.actors) || value.actors.length !== 2) throw Error('Elige un archivo de proyecto guardado desde el taller.');
    const actors = value.actors.map(actor => {
      if (!actor || !named(characters, actor.art) || !validPosition(actor.position) || !actor.rules || typeof actor.rules !== 'object' || Array.isArray(actor.rules)) {
        throw Error('El archivo necesita dos personajes y posiciones válidas.');
      }
      const rules = {};
      for (const [event, commandList] of Object.entries(actor.rules)) {
        if (!named(events, event) || !Array.isArray(commandList) || commandList.length > 8 || commandList.some(command => !named(commands, command))) {
          throw Error('El archivo contiene bloques que el taller no reconoce.');
        }
        if (commandList.length) rules[event] = [...commandList];
      }
      return { art: actor.art, position: [...actor.position], speech: text(actor.speech, 56), rules };
    });
    if (same(actors[0].position, actors[1].position) || same(actors[0].position, value.goal)) {
      throw Error('Dales a los personajes dos salidas distintas y pon la meta fuera de la salida del personaje 1.');
    }
    return { format, title: text(value.title, 36) || 'Mi primer juego', background: value.background, goal: [...value.goal], actors };
  }

  function playProject(value) {
    const project = readProject(value);
    const positions = project.actors.map(actor => [...actor.position]);
    const checks = { goal: false, touch: false, message: false };
    const frames = [];
    const queue = [];
    const emit = (index, event) => {
      const blocks = project.actors[index].rules[event] || [];
      if (blocks.length) queue.push({ index, event, blocks });
      return blocks.length > 0;
    };
    const show = (line, speech = '') => frames.push({ positions: positions.map(position => [...position]), line, speech });
    const error = message => ({ frames, checks, message, success: false });
    emit(0, 'start'); emit(1, 'start');
    show('Los personajes vuelven a su salida.');
    if (!queue.length) return error('Agrega bloques a «Al pulsar la bandera» para que empiece el juego.');
    let steps = 0;
    for (const { index, event, blocks } of queue) {
      const other = 1 - index;
      const label = `Personaje ${index + 1}`;
      for (const [offset, command] of blocks.entries()) {
        if (++steps > 40) return error('El juego envió muchas respuestas seguidas. Revisa si un sobre vuelve a activar el mismo mensaje.');
        if (moves[command]) {
          const [x, y] = positions[index], [dx, dy] = moves[command];
          const next = [x + dx, y + dy];
          if (!validPosition(next)) return error(`${label} salió del tablero en el bloque ${offset + 1} de «${events[event]}». Cambia esa flecha.`);
          const overlapped = same(positions[index], positions[other]);
          positions[index] = next;
          if (index === 0 && same(next, project.goal)) checks.goal = true;
          if (!overlapped && same(next, positions[other])) {
            const moved = emit(index, 'touch'), touched = emit(other, 'touch');
            checks.touch ||= moved || touched;
            show('¡Los dos personajes se encontraron!');
          } else show(`${label}: ${commands[command]}.`);
        } else if (command === 'say') {
          show(`${label} habla.`, project.actors[index].speech || '¡Hola!');
        } else {
          const color = command.slice(5);
          const answered = emit(other, color);
          checks.message ||= answered;
          show(`${label} envía un sobre ${commands[command].split(' ').at(-1)}. ${answered ? 'El otro personaje responde.' : 'Busca un bloque de recepción de ese mismo color.'}`);
        }
      }
    }
    const success = Object.values(checks).every(Boolean);
    const message = success ? '¡Tu juego funciona! Ya puedes guardarlo y compartirlo.' :
      !checks.goal ? 'Lleva al personaje 1 hasta la bandera dorada.' :
      !checks.touch ? 'Haz que se toquen y agrega una acción en «Al tocar al otro».' :
      'Envía un sobre y agrega al otro personaje una respuesta del mismo color.';
    return { frames, checks, message, success };
  }

  function escape(value) { return E.escape(value); }
  const tabs = { scene: 'Escena', blocks: 'Bloques', files: 'Guardar' };
  const placeNames = ['Personaje 1', 'Personaje 2', 'Meta'];
  const eventNames = Object.entries(events);
  function action(name, value, label, { selected, disabled = false, primary = false } = {}) {
    const pressed = selected === undefined ? '' : `aria-pressed="${selected}"`;
    return `<button type="button" class="${primary ? 'green-button' : 'demo-button'}" data-studio-action="${name}" data-studio-value="${escape(value)}" ${pressed} ${disabled ? 'disabled' : ''}>${escape(label)}</button>`;
  }
  const options = (choices, selected) => Object.entries(choices).map(([id, label]) => `<option value="${id}" ${id === selected ? 'selected' : ''}>${label}</option>`).join('');

  function studio({ round, current, body, context, render, completeRound }) {
    const storageKey = round.storageKey || 'aula:segundo:proyecto';
    current.project ??= freshProject();
    if (round.title && !current.initialized) current.project.title = round.title;
    current.initialized = true;
    current.tab ??= 'blocks';
    current.actor ??= 0;
    current.event ??= 'start';
    current.place ??= 0;
    const project = current.project;
    const editable = () => !current.running && !current.done;
    const actor = project.actors[current.actor];
    const program = actor.rules[current.event] || [];
    const settings = () => `<div class="g2-studio-settings">
      <label for="g2-studio-title">Nombre del juego <input id="g2-studio-title" data-studio-field="title" maxlength="36" value="${escape(project.title)}" ${editable() ? '' : 'disabled'}></label>
      <label>Fondo <select data-studio-field="background" ${editable() ? '' : 'disabled'}>${options(backgrounds, project.background)}</select></label>
      ${project.actors.map((entry, index) => `<label>Personaje ${index + 1} <select data-studio-field="actor-${index}" ${editable() ? '' : 'disabled'}>${options(characters, entry.art)}</select></label>`).join('')}
      <p>Elige qué mover y toca una casilla.</p>
      <div class="g2-studio-row">${placeNames.map((name, index) => action('place', index, name, { selected: current.place === index, disabled: !editable() })).join('')}</div></div>`;
    const blocks = () => `<div class="g2-studio-blocks">
      <div class="g2-studio-row" aria-label="Personaje que estás programando">${project.actors.map((entry, index) => action('actor', index, `${index + 1}. ${characters[entry.art]}`, { selected: current.actor === index, disabled: !editable() })).join('')}</div>
      <div class="g2-studio-events"><label>Cuando pasa esto <select data-studio-field="event" ${editable() ? '' : 'disabled'}>${options(events, current.event)}</select></label>${Object.keys(actor.rules).length ? `<small>${Object.keys(actor.rules).length} regla${Object.keys(actor.rules).length === 1 ? '' : 's'} en este personaje</small>` : ''}</div>
      <div class="g2-studio-sequence" aria-label="Bloques en orden">${program.length ? program.map((block, index) => action('slot', index, `${index + 1}. ${commands[block]}`, { selected: current.slot === index, disabled: !editable() })).join('') : '<span>Agrega el primer bloque.</span>'}</div>
      <div class="g2-studio-row g2-studio-palette" aria-label="Bloques disponibles">${Object.entries(commands).map(([id, name]) => action('add', id, name, { disabled: !editable() || program.length >= 8 })).join('')}</div>
      <div class="g2-studio-row">${action('remove', '', 'Quitar bloque', { disabled: !editable() || current.slot === undefined })}${action('move', -1, 'Mover antes', { disabled: !editable() || current.slot === undefined || current.slot === 0 })}${action('move', 1, 'Mover después', { disabled: !editable() || current.slot === undefined || current.slot === program.length - 1 })}</div>
      ${program.includes('say') ? `<label class="g2-speech-label">Mi frase <input data-studio-field="speech" maxlength="56" value="${escape(actor.speech)}" placeholder="¡Hola!" ${editable() ? '' : 'disabled'}></label>` : ''}</div>`;
    const files = () => `<div class="g2-studio-files"><p>Guarda el proyecto en este equipo o descarga un archivo del aula. Otra pareja puede abrirlo, cambiar una regla y volver a probar.</p>
      <div class="g2-studio-row">${action('save', '', 'Guardar borrador')}${action('open-draft', '', 'Recuperar borrador', { disabled: !editable() })}${action('download', '', 'Descargar juego', { primary: true })}${action('import', '', 'Abrir archivo', { disabled: !editable() })}</div>
      <input type="file" data-studio-import accept="application/json,.json" hidden></div>`;
    function board(positions, interactive) {
      return Array.from({ length: columns * rows }, (_, index) => {
        const point = [index % columns, Math.floor(index / columns)];
        const figure = positions.flatMap((position, a) => same(point, position) ? [a] : []);
        const goal = same(project.goal, point);
        const markers = (goal ? '<span class="g2-studio-flag" aria-hidden="true">⚑</span>' : '') + figure.map(a => `<span class="g2-studio-figure">${E.art(project.actors[a].art)}<b>${a + 1}</b></span>`).join('');
        const label = `Fila ${point[1] + 1}, columna ${point[0] + 1}${goal ? ', meta' : ''}${figure.map(a => `, personaje ${a + 1}`).join('')}`;
        const cell = `class="g2-studio-cell${goal ? ' is-goal' : ''}" aria-label="${label}"`;
        return interactive ? `<button type="button" ${cell} data-studio-cell="${index}">${markers}</button>` : `<span role="img" ${cell}>${markers}</span>`;
      }).join('');
    }
    const snapshot = current.result?.frames.at(-1);
    const stage = current.tab === 'scene' && editable() ? project.actors.map(entry => entry.position)
      : snapshot?.positions || project.actors.map(entry => entry.position);
    const screen = { scene: settings, blocks, files }[current.tab];
    body.innerHTML = `<section class="g2-studio" aria-label="Taller de programación">
      <div class="g2-studio-stage"><p class="g2-task">${escape(project.title)}</p>
        <div class="g2-studio-board" data-setting="${project.background}" role="group" aria-label="Tablero del juego">${board(stage, editable() && current.tab === 'scene')}</div>
        <p class="g2-studio-caption" aria-live="polite">${escape(snapshot?.speech || snapshot?.line || 'Personaje 1 va a la bandera dorada.')}</p>
        <div class="g2-studio-checks">${Object.entries(metrics).map(([id, label]) => `<span class="${current.result?.checks[id] ? 'is-checked' : ''}">${current.result?.checks[id] ? '✓' : '○'} ${label}</span>`).join('')}</div>
        ${current.done ? '' : action('play', '', '⚑ Probar desde el inicio', { primary: true, disabled: !!current.running })}
      </div><div class="g2-studio-workbench"><div class="g2-studio-row" aria-label="Menú del taller">${Object.entries(tabs).map(([id, label]) => action('tab', id, label, { selected: id === current.tab, disabled: !!current.running })).join('')}</div>
      ${screen()}</div></section>`;
    const host = body.querySelector('.g2-studio');
    const signal = { signal: context.signal };
    const blocked = () => context.paused() || context.signal.aborted || current.running;
    function refresh() {
      delete current.result;
      context.feedback('');
      render();
    }
    function setProject(value) {
      current.project = readProject(value);
      current.actor = 0; current.event = 'start'; current.place = 0;
      current.tab = 'blocks'; delete current.slot; delete current.result;
      context.feedback('El juego está abierto. Prueba el programa o cambia un bloque.', 'correct');
      render();
    }
    function save() {
      try { localStorage.setItem((window.AULA_CONFIG?.account || "guest") + ":" + storageKey, JSON.stringify(readProject(project))); context.feedback('Borrador guardado en este equipo.', 'correct'); }
      catch { context.feedback('Este navegador no pudo guardar el borrador. Puedes descargar el archivo del juego.', 'retry'); }
    }
    function restore() {
      try {
        const item = localStorage.getItem((window.AULA_CONFIG?.account || "guest") + ":" + storageKey);
        if (!item) { context.feedback('Aún no hay un borrador guardado en este equipo.'); return; }
        setProject(JSON.parse(item));
      } catch { context.feedback('El borrador no pudo abrirse. Puedes elegir un archivo del aula.', 'retry'); }
    }
    function download() {
      const file = new Blob([JSON.stringify(readProject(project), null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file); link.download = 'mi-juego-aula.json';
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      context.feedback('Archivo listo para que otra pareja lo abra en el taller.', 'correct');
    }
    function updateBlocks(blockList) {
      if (blockList.length) actor.rules[current.event] = blockList;
      else delete actor.rules[current.event];
      refresh();
    }
    function place(index) {
      const point = [index % columns, Math.floor(index / columns)];
      const taken = current.place === 2 ? same(point, project.actors[0].position) : same(point, project.actors[1 - current.place].position)
        || (current.place === 0 && same(point, project.goal));
      if (taken) { context.feedback('Elige una salida distinta para cada personaje y una meta fuera de la salida del personaje 1.', 'retry'); return; }
      if (current.place === 2) project.goal = point;
      else project.actors[current.place].position = point;
      refresh();
    }

    async function run() {
      const result = playProject(project);
      current.running = true;
      host.querySelectorAll('button, select, input').forEach(control => { control.disabled = true; });
      context.feedback('Mira cómo se ejecutan tus bloques.');
      try {
        const stage = host.querySelector('.g2-studio-board');
        const caption = host.querySelector('.g2-studio-caption');
        const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250;
        for (const frame of result.frames) {
          if (context.signal.aborted) return;
          stage.innerHTML = board(frame.positions, false);
          caption.textContent = frame.speech || frame.line;
          if (delay) await new Promise(resolve => setTimeout(resolve, delay));
        }
        if (context.signal.aborted) return;
        current.result = result;
      } finally { current.running = false; }
      if (result.success && !current.done) { current.tab = 'files'; completeRound(result.message); }
      else { context.feedback(result.message, result.success ? 'correct' : 'retry'); render(); }
    }

    host.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || blocked()) return;
      const { studioAction, studioValue, studioCell } = button.dataset;
      if (studioAction === 'play') { void run(); return; }
      if (studioAction === 'tab') { current.tab = studioValue; render(); return; }
      if (studioAction === 'save') { save(); return; }
      if (studioAction === 'download') { download(); return; }
      if (!editable()) return;
      if (studioCell !== undefined) { place(Number(studioCell)); return; }
      switch (studioAction) {
        case 'open-draft': restore(); break;
        case 'import': host.querySelector('[data-studio-import]').click(); break;
        case 'place': current.place = Number(studioValue); render(); break;
        case 'actor': current.actor = Number(studioValue); delete current.slot; render(); break;
        case 'slot': current.slot = Number(studioValue); render(); break;
        case 'add': if (program.length < 8) updateBlocks([...program, studioValue]); break;
        case 'remove': {
          const next = program.filter((_, index) => index !== current.slot);
          delete current.slot; updateBlocks(next); break;
        }
        case 'move': {
          const from = current.slot, to = from + Number(studioValue);
          if (!Number.isInteger(from) || to < 0 || to >= program.length) break;
          const next = [...program];
          [next[from], next[to]] = [next[to], next[from]];
          current.slot = to; updateBlocks(next); break;
        }
      }
    }, signal);
    host.addEventListener('input', event => {
      if (!editable() || blocked()) return;
      if (event.target.dataset.studioField === 'title') {
        project.title = event.target.value.slice(0, 36);
        host.querySelector('.g2-studio-stage .g2-task').textContent = project.title || 'Mi primer juego';
      }
      if (event.target.dataset.studioField === 'speech') actor.speech = event.target.value.slice(0, 56);
    }, signal);
    host.addEventListener('change', async event => {
      const { studioField, studioImport } = event.target.dataset;
      if (blocked() || !editable()) return;
      if (studioImport !== undefined) {
        const file = event.target.files[0];
        if (!file) return;
        try {
          if (file.size > 24000) throw Error('Elige el archivo pequeño que descargaste desde este taller.');
          const value = JSON.parse(await file.text());
          if (!blocked() && editable() && host.isConnected) setProject(value);
        } catch (error) {
          if (host.isConnected) context.feedback(error instanceof SyntaxError ? 'Ese archivo no contiene un juego del aula.' : error.message, 'retry');
        }
        return;
      }
      if (studioField === 'event') { current.event = event.target.value; delete current.slot; render(); }
      if (studioField === 'background') { project.background = event.target.value; refresh(); }
      if (studioField?.startsWith('actor-')) { project.actors[Number(studioField.at(-1))].art = event.target.value; refresh(); }
    }, signal);
  }

  window.SecondGradeExtensions = { ...window.SecondGradeExtensions, studio };
  window.SecondGradeStudio = { freshProject, readProject, playProject };
})();
