'use strict';
(() => {
  const G = window.ClassGames, E = window.SecondGrade, S = window.SecondGradeScenarios;
  const C = window.ClassChallenges ||= {};
  const { frame, toolbar, finish, completed, shuffle } = G.shared;
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function setup(root, context) { if (context.store.complete) { completed(root, context); return null; } return frame(root, context); }
  const visual = round => round.scene !== undefined ? E.trustScene(round.scene) : round.art ? E.art(round.art) : '';
  async function playCollision(stage, blocks, signal) {
    const butterfly = stage.querySelector('[data-collision-butterfly]');
    const target = stage.querySelector('[data-collision-target]');
    const status = stage.querySelector('[data-collision-status]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = () => reduced ? Promise.resolve() : new Promise(resolve => setTimeout(resolve, 420));
    stage.closest('.g2-program-game').querySelectorAll('button').forEach(button => { button.disabled = true; });
    butterfly.classList.add('at-target');
    status.textContent = 'La mariposa llegó y tocó al otro personaje.';
    await wait();
    if (blocks[0] !== 'touch' || signal.aborted) return !signal.aborted;
    const actions = {
      hide: () => { butterfly.classList.add('is-hidden'); return 'La mariposa se oculta.'; },
      home: () => { butterfly.classList.remove('at-target'); return 'La mariposa vuelve a la salida.'; },
      show: () => { butterfly.classList.remove('is-hidden'); return 'La mariposa vuelve a aparecer.'; },
      hop: () => { target.classList.add('is-hopping'); return 'La rana dice «Intenta otra vez».'; },
      grow: () => { target.classList.add('is-grown'); return 'La flor crece.'; },
      win: () => 'La flor dice «¡Ganaste!»',
    };
    for (const block of blocks.slice(1)) {
      if (signal.aborted || !stage.isConnected) return false;
      const action = actions[block];
      if (!action) break;
      status.textContent = action();
      await wait();
    }
    return !signal.aborted && stage.isConnected;
  }
  function run(id, root, context) {
    const config = S.games[id]; if (!config) throw Error(`Juego de segundo desconocido: ${id}`);
    const ui = setup(root, context); if (!ui) return;
    const state = context.store;
    const rounds = context.finalStation ? [config.rounds.at(-1)] : [...config.rounds, ...(context.extended ? config.extendedRounds || [] : [])];
    const signalRounds = new WeakSet();
    state.round ??= 0; state.children ??= {};
    const child = () => state.children[state.round] ||= {};
    function progress() { ui.progress(`Reto ${state.round + 1} de ${rounds.length}`, (state.round + (child().done ? 1 : 0)) / rounds.length); }
    function completeRound(message = 'La solución cumple la consigna y fue comprobada.') {
      const current = child(); if (current.done) return;
      current.done = true; state.solved = state.round + 1; state[config.flag] = true;
      context.feedback(message, 'correct'); context.celebrate();
      if (config.finishAfterLastRound && state.round === rounds.length - 1) {
        finish(root, context, config.message);
        return;
      }
      render();
    }
    function nextControl() {
      if (!child().done) return;
      toolbar(ui, state.round === rounds.length - 1 ? 'Terminar práctica ✓' : 'Siguiente reto', () => {
        if (state.round === rounds.length - 1) { finish(root, context, config.message); return; }
        state.round++; render(); context.feedback('Observa la nueva situación antes de responder.');
      }, context.signal);
    }
    function renderChoice(round, current) {
      const figures = round.figures?.map(figure => figure ||
        (current.done ? round.choices.find(([id]) => id === current.answer)[1].split(' ')[0] : null));
      const board = figures ? `<div class="g2-pattern-tape" aria-label="Secuencia de figuras">${figures.map(figure => figure
        ? `<span>${E.escape(figure)}</span>` : '<span data-pattern-empty aria-label="Espacio vacío">?</span>').join('')}</div>` : '';
      ui.body.innerHTML = `<div class="g2-choice-layout"><div class="g2-round-visual">${visual(round)}</div><div><p class="g2-task">${E.escape(round.prompt)}</p>${board}<div class="g2-choice-grid">${round.choices.map(([id, label]) => `<button type="button" data-choice="${E.escape(id)}" class="${current.done && id === round.answer ? 'is-correct' : ''}" ${current.done ? 'disabled' : board ? 'draggable="true"' : ''}>${E.escape(label)}</button>`).join('')}</div></div></div>`;
      const options = { signal: context.signal };
      const dragType = 'application/x-aula-figure';
      function answer(id) {
        if (current.done) return;
        if (id !== round.answer) {
          context.feedback(round.figures ? 'Esa figura rompe el patrón. Lee las formas en orden y vuelve a probar.' : 'Revisa la pista y prueba otra vez.', 'retry');
          return;
        }
        current.answer = id;
        completeRound(round.figures ? 'Esa figura completa la secuencia.' : 'La decisión coincide con la evidencia de la situación.');
      }
      ui.body.querySelectorAll('[data-choice]').forEach(button => {
        button.addEventListener('click', () => answer(button.dataset.choice), options);
        if (round.figures) button.addEventListener('dragstart', event => {
          event.dataTransfer.setData(dragType, button.dataset.choice);
        }, options);
      });
      const empty = ui.body.querySelector('[data-pattern-empty]');
      empty?.addEventListener('dragover', event => { if (event.dataTransfer.types.includes(dragType)) event.preventDefault(); }, options);
      empty?.addEventListener('drop', event => {
        const value = event.dataTransfer.getData(dragType);
        if (value) { event.preventDefault(); answer(value); }
      }, options);
    }
    function renderMatch(round, current) {
      current.matched ??= [];
      const right = current.rightOrder ||= shuffle(round.pairs.map((_, index) => index));
      ui.body.innerHTML = `<div class="g2-match-game"><p class="g2-task">${E.escape(round.prompt)}</p>${visual(round)}<div class="g2-match-columns"><div>${round.pairs.map((pair, index) => `<button type="button" data-left="${index}" class="${current.left === index ? 'is-selected' : ''} ${current.matched.includes(index) ? 'is-done' : ''}" ${current.matched.includes(index) || current.done ? 'disabled' : 'draggable="true"'}>${E.escape(pair[1])}</button>`).join('')}</div><div>${right.map(index => `<button type="button" data-right="${index}" class="${current.matched.includes(index) ? 'is-done' : ''}" ${current.matched.includes(index) || current.done ? 'disabled' : ''}>${E.escape(round.pairs[index][3])}</button>`).join('')}</div></div></div>`;
      const options = { signal: context.signal };
      const dragType = 'application/x-aula-pair';
      ui.body.querySelectorAll('[data-left]').forEach(button => {
        button.addEventListener('click', () => { current.left = +button.dataset.left; render(); }, options);
        button.addEventListener('dragstart', event => {
          event.dataTransfer.setData(dragType, button.dataset.left);
          event.dataTransfer.effectAllowed = 'move';
        }, options);
      });
      function matchPair(index) {
        if (!Number.isInteger(current.left)) { context.feedback('Primero elige un elemento de la columna izquierda.'); return; }
        if (index !== current.left) { context.feedback('Esas dos tarjetas no describen la misma relación. Compara sus funciones.', 'retry'); return; }
        if (current.matched.includes(index)) return;
        current.matched.push(index); delete current.left;
        if (current.matched.length === round.pairs.length) completeRound('Relacionaste todas las parejas usando su función.'); else { context.feedback('Pareja correcta. Continúa con las que faltan.', 'correct'); render(); }
      }
      ui.body.querySelectorAll('[data-right]').forEach(button => {
        button.addEventListener('click', () => matchPair(+button.dataset.right), options);
        button.addEventListener('dragover', event => {
          if (!button.disabled && event.dataTransfer.types.includes(dragType)) event.preventDefault();
        }, options);
        button.addEventListener('drop', event => {
          const source = event.dataTransfer.getData(dragType);
          if (button.disabled || !/^\d+$/.test(source)) return;
          event.preventDefault();
          current.left = Number(source);
          matchPair(+button.dataset.right);
        }, options);
      });
    }
    function renderMemory(round, current) {
      current.matched ??= [];
      current.open ??= [];
      const deck = current.deck ||= shuffle(round.pairs.flatMap((_, index) => [index * 2, index * 2 + 1]));
      ui.body.innerHTML = `<div class="g2-memory-game"><p class="g2-task">${E.escape(round.prompt)}</p>
        <div class="g2-memory-grid">${deck.map((id, index) => {
          const pair = Math.floor(id / 2);
          const shown = current.open.includes(id) || current.matched.includes(pair);
          const label = shown ? round.pairs[pair][id % 2 ? 3 : 1] : `Tarjeta ${index + 1}`;
          return `<button type="button" data-memory="${id}" class="${shown ? 'is-revealed' : ''}" aria-label="${E.escape(label)}" ${current.matched.includes(pair) ? 'disabled' : ''}>${shown ? E.escape(label) : '✦'}</button>`;
        }).join('')}</div>
        <p>Encontraste ${current.matched.length} de ${round.pairs.length} parejas.</p></div>`;
      ui.body.querySelectorAll('[data-memory]').forEach(button => button.addEventListener('click', () => {
        const card = Number(button.dataset.memory);
        if (current.open.length === 2) current.open = [];
        if (current.open.includes(card)) return;
        current.open.push(card);
        if (current.open.length === 2) {
          const [first, second] = current.open.map(id => Math.floor(id / 2));
          if (first === second) {
            current.matched.push(first);
            current.open = [];
            if (current.matched.length === round.pairs.length) { completeRound('Encontraste todas las parejas de herramientas.'); return; }
          } else context.feedback('Esas tarjetas corresponden a herramientas diferentes. Elige otra pareja.', 'retry');
        }
        render();
        ui.body.querySelector(`[data-memory="${card}"]:not(:disabled)`)?.focus({ preventScroll: true });
      }, { signal: context.signal }));
    }
    function renderSort(round, current) {
      current.index ??= 0; current.placed ??= [];
      const card = round.cards[current.index];
      ui.body.innerHTML = `<div class="g2-sort-game"><p class="g2-task">${E.escape(round.prompt)}</p><div class="g2-sort-card">${card ? E.art(card[3] || 'folder') : ''}<strong>${card ? E.escape(card[1]) : 'Clasificación completa'}</strong><small>${Math.min(current.index + 1, round.cards.length)} de ${round.cards.length}</small></div><div class="g2-bin-grid ${id === 'g2r-traffic' ? 'g2-traffic-bins' : ''}">${round.bins.map(([id, label]) => `<button type="button" data-bin="${E.escape(id)}" ${current.done ? 'disabled' : ''}>${E.escape(label)}</button>`).join('')}</div><div class="g2-sort-summary">${round.bins.map(([id, label]) => `<span><strong>${current.placed.filter(item => item.bin === id).length}</strong>${E.escape(label)}</span>`).join('')}</div></div>`;
      ui.body.querySelectorAll('[data-bin]').forEach(button => button.addEventListener('click', () => {
        if (button.dataset.bin !== card[2]) { context.feedback('Esa categoría no describe este ejemplo. Piensa en su función o estado.', 'retry'); return; }
        current.placed.push({ card: card[0], bin: card[2] }); current.index++;
        if (current.index === round.cards.length) completeRound('Clasificaste todos los ejemplos con el criterio indicado.'); else { context.feedback('Clasificación correcta. Revisa ahora la siguiente tarjeta.', 'correct'); render(); }
      }, { signal: context.signal }));
    }
    function renderOrder(round, current) {
      current.position ??= 0; current.order ??= [];
      const available = current.available ||= shuffle(round.steps.map((_, index) => index));
      ui.body.innerHTML = `<div class="g2-order-game"><div class="g2-round-visual">${visual(round)}</div><div><p class="g2-task">${E.escape(round.prompt)}</p><div class="g2-order-result">${current.order.map((index, place) => E.badge(place + 1, round.steps[index][1])).join('') || '<span class="g2-empty">La secuencia aparecerá aquí.</span>'}</div><div class="g2-order-options">${available.filter(index => !current.order.includes(index)).map(index => `<button type="button" data-step="${index}" ${current.done ? 'disabled' : ''}>${E.escape(round.steps[index][1])}</button>`).join('')}</div></div></div>`;
      ui.body.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
        const index = +button.dataset.step;
        if (index !== current.position) { context.feedback('Ese paso ocurre más adelante. Busca qué debe pasar primero.', 'retry'); return; }
        current.order.push(index); current.position++;
        if (current.position === round.steps.length) completeRound('La secuencia conserva el orden necesario de principio a fin.'); else { context.feedback('Paso correcto. Continúa desde el resultado actual.', 'correct'); render(); }
      }, { signal: context.signal }));
    }
    function renderProgram(round, current) {
      current.queue ??= [];
      const labels = Object.fromEntries(round.palette.map(([id, label]) => [id, label]));
      const kinds = Object.fromEntries(round.palette.map(([id, , kind]) => [id, kind]));
      const scene = !round.collision ? visual(round) : `<div class="g2-collision-stage" aria-label="Escenario de colisiones">
        <span data-collision-butterfly>🦋</span><span data-collision-target>${round.collision === 'frog' ? '🐸' : '🌼'}</span>
        <p data-collision-status role="status">${current.done ? 'Colisión comprobada.' : 'Salida de la mariposa'}</p>
      </div>`;
      ui.body.innerHTML = `<div class="g2-program-game"><div class="g2-program-scene">${scene}<p>${E.escape(round.prompt)}</p></div><div class="g2-program-work"><div class="g2-program-queue">${current.queue.length ? E.sequence(current.queue, { labels, kinds }) : '<span class="g2-empty">Agrega los bloques en orden.</span>'}</div><div class="g2-palette">${round.palette.map(([id, label, kind]) => E.block(label, kind, { button: true, value: id })).join('')}</div><div class="g2-program-actions"><button type="button" class="demo-button" data-undo ${current.queue.length && !current.done ? '' : 'disabled'}>Quitar último</button><button type="button" class="green-button" data-run ${current.queue.length && !current.done ? '' : 'disabled'}>Ejecutar programa</button></div></div></div>`;
      ui.body.querySelectorAll('.g2-palette [data-block]').forEach(button => {
        button.disabled = !!current.done;
        button.addEventListener('click', () => { if (current.queue.length < round.expected.length + 2) current.queue.push(button.dataset.block); render(); }, { signal: context.signal });
      });
      ui.body.querySelector('[data-undo]')?.addEventListener('click', () => { current.queue.pop(); render(); }, { signal: context.signal });
      ui.body.querySelector('[data-run]')?.addEventListener('click', async () => {
        if (round.collision) {
          const stage = ui.body.querySelector('.g2-collision-stage');
          if (!await playCollision(stage, current.queue, context.signal)) return;
          if (!equal(current.queue, round.expected)) {
            const first = round.expected.findIndex((block, index) => block !== current.queue[index]);
            context.feedback(first < 0 ? 'Quita los bloques que sobran y vuelve a probar.' : `Revisa el paso ${first + 1}. Debe ser «${labels[round.expected[first]]}».`, 'retry');
            render();
            return;
          }
        }
        current.tested = true;
        if (!equal(current.queue, round.expected)) { context.feedback(current.queue.length !== round.expected.length ? 'El programa necesita otra cantidad de bloques. Revisa la meta.' : 'La cantidad coincide, pero el evento o el orden todavía cambia el resultado.', 'retry'); return; }
        completeRound('Ejecutaste el programa y produjo el resultado esperado.');
      }, { signal: context.signal });
    }
    function renderNested(round, current) {
      current.outer ??= 1; current.inner ??= 1; current.action ??= round.actions[0][0];
      const control = (name, value, label) => `<div class="g2-counter"><small>${label}</small><button type="button" data-minus="${name}" ${value <= 1 || current.done ? 'disabled' : ''}>−</button><strong>${value}</strong><button type="button" data-plus="${name}" ${value >= 8 || current.done ? 'disabled' : ''}>+</button></div>`;
      ui.body.innerHTML = `<div class="g2-nested-game"><div class="g2-program-scene">${visual(round)}<p>${E.escape(round.prompt)}</p></div><div class="g2-nested-editor">${control('outer', current.outer, 'BUCLE EXTERIOR')}${control('inner', current.inner, 'REPETICIONES INTERNAS')}<div class="g2-action-picker">${round.actions.map(([id, label]) => `<button type="button" data-action="${id}" aria-pressed="${current.action === id}" ${current.done ? 'disabled' : ''}>${E.escape(label)}</button>`).join('')}</div><p class="g2-calculation"><strong>${current.outer} × ${current.inner} = ${current.outer * current.inner}</strong> acciones</p><button type="button" class="green-button" data-check>Construir y probar</button></div></div>`;
      ui.body.querySelectorAll('[data-minus]').forEach(button => button.addEventListener('click', () => { current[button.dataset.minus]--; render(); }, { signal: context.signal }));
      ui.body.querySelectorAll('[data-plus]').forEach(button => button.addEventListener('click', () => { current[button.dataset.plus]++; render(); }, { signal: context.signal }));
      ui.body.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => { current.action = button.dataset.action; render(); }, { signal: context.signal }));
      ui.body.querySelector('[data-check]').addEventListener('click', () => {
        if (current.outer !== round.expected.outer || current.inner !== round.expected.inner || current.action !== round.expected.action) { context.feedback('La prueba no coincide todavía. Revisa por separado el exterior, el interior y la acción.', 'retry'); return; }
        current.tested = true; completeRound('Los dos niveles y la acción producen exactamente la meta.');
      }, { signal: context.signal });
    }
    function renderDesign(round, current) {
      current.values ??= {};
      ui.body.innerHTML = `<div class="g2-design-game"><div class="g2-program-scene">${visual(round)}<p>${E.escape(round.prompt)}</p></div><div class="g2-design-fields">${round.fields.map(field => `<fieldset><legend>${E.escape(field.label)}</legend>${field.options.map(([id, label]) => `<button type="button" data-field="${field.id}" data-value="${id}" aria-pressed="${current.values[field.id] === id}" ${current.done ? 'disabled' : ''}>${E.escape(label)}</button>`).join('')}</fieldset>`).join('')}<button type="button" class="green-button" data-check>Probar proyecto</button></div></div>`;
      ui.body.querySelectorAll('[data-field]').forEach(button => button.addEventListener('click', () => { current.values[button.dataset.field] = button.dataset.value; render(); }, { signal: context.signal }));
      ui.body.querySelector('[data-check]').addEventListener('click', () => {
        const missing = round.fields.some(field => !current.values[field.id]);
        if (missing) { context.feedback('El proyecto todavía tiene una decisión vacía.', 'retry'); return; }
        if (round.fields.some(field => current.values[field.id] !== field.answer)) { context.feedback('El proyecto se ejecutó, pero alguna elección no cumple la meta. Revisa cada criterio.', 'retry'); return; }
        current.tested = true; completeRound('El diseño cumple la meta y tiene una prueba concreta.');
      }, { signal: context.signal });
    }
    function renderEvidence(round, current) {
      current.selected ??= [];
      const expected = round.clues.filter(item => item[2]).map(item => item[0]).sort();
      ui.body.innerHTML = `<div class="g2-evidence-game">${E.trustScene(round.scene)}<div><p class="g2-task">${E.escape(round.prompt)}</p><div class="g2-evidence-grid">${round.clues.map(([id, label]) => `<button type="button" data-clue="${id}" aria-pressed="${current.selected.includes(id)}" ${current.done ? 'disabled' : ''}>${E.escape(label)}</button>`).join('')}</div><button type="button" class="green-button" data-check>Revisar pistas</button></div></div>`;
      ui.body.querySelectorAll('[data-clue]').forEach(button => button.addEventListener('click', () => { const id = button.dataset.clue; current.selected = current.selected.includes(id) ? current.selected.filter(item => item !== id) : [...current.selected, id]; render(); }, { signal: context.signal }));
      ui.body.querySelector('[data-check]').addEventListener('click', () => {
        if (!equal([...current.selected].sort(), expected)) { context.feedback('Hay una pista importante sin marcar o una señal que por sí sola no demuestra confianza.', 'retry'); return; }
        completeRound('Elegiste las pistas que permiten detenerse, verificar y pedir ayuda.');
      }, { signal: context.signal });
    }
    function renderRoute(round, current) {
      current.queue ??= [...(round.initialQueue || [])];
      const key = position => position.join(',');
      const goal = key(round.goal);
      const palette = Object.fromEntries(round.palette.map(([id, label, , command]) => [id, { label, command }]));
      const names = Object.fromEntries(round.palette.map(([id, label]) => [id, label]));
      const stateAt = (position, itemCells, dryCells, line = '') => ({ position, itemCells: [...itemCells], dryCells: [...dryCells], line });
      const initial = () => stateAt(round.start, round.items.map(key), round.dry.map(key));
      const here = current.preview || initial();
      const blockLimit = round.blockLimit || 24;
      const goalMarker = round.goalSprite ? E.art(round.goalSprite) : round.goalIcon || '⚑';
      const grid = Array.from({ length: round.width * round.height }, (_, index) => {
        const at = key([index % round.width, Math.floor(index / round.width)]);
        const blocked = round.walls.some(wall => key(wall) === at);
        const item = here.itemCells.includes(at);
        const dry = here.dryCells.includes(at);
        const actor = key(here.position) === at;
        const label = [actor && 'Personaje', at === goal && 'Meta', blocked && 'Obstáculo', item && (round.itemArt || 'Objeto para recoger'), dry && 'Planta seca'].filter(Boolean).join(', ') || 'Camino';
        const pileCount = round.pile ? here.itemCells.filter(position => position === at).length : 0;
        const marker = blocked ? '×' : [
          round.items.some(position => key(position) === at) && `<span data-route-item="${at}" ${item || round.pile ? '' : 'hidden'}>${round.pile ? `Tierra <b data-pile-count>${pileCount}</b>` : round.itemSprite ? E.art(round.itemSprite) : '◆'}</span>`,
          round.dry.some(position => key(position) === at) && `<span data-route-dry="${at}" ${dry ? '' : 'hidden'}>♧</span>`,
          at === goal && `<span data-route-goal ${item || dry ? 'hidden' : ''}>${goalMarker}</span>`,
        ].filter(Boolean).join(' ');
        return `<span class="g2-route-cell ${blocked ? 'is-blocked' : ''} ${at === goal ? 'is-goal' : ''}" aria-label="${E.escape(label)}" role="img"><span class="g2-route-marker" aria-hidden="true">${marker}</span>${actor ? `<span class="g2-route-traveller">${E.art(round.art)}</span>` : ''}</span>`;
      }).join('');
      ui.body.innerHTML = `<div class="g2-route-activity">
        <div><p class="g2-task">${E.escape(round.prompt)}</p>
          <div class="g2-route-grid" role="group" aria-label="Tablero del recorrido" style="--columns:${round.width}">${grid}</div>
          <p class="g2-route-legend">${round.items.length ? round.itemSprite ? `${round.itemArt}: usa Recoger · ` : '◆ Recoger · ' : ''}${round.dry.length ? '♧ Regar · ' : ''}${round.goalSprite ? E.escape(E.labels[round.goalSprite]) : round.goalIcon || '⚑'}: meta${round.walls.length ? ' · × Obstáculo' : ''}</p>
          <p class="g2-route-result" aria-live="polite">${E.escape(here.line)}</p>
        </div>
        <div class="g2-route-editor">
          <p class="g2-task">Tus bloques${round.blockLimit ? ` · ${current.queue.length}/${blockLimit}` : ''}</p>
          ${round.maxMoves ? `<p class="g2-route-legend">Máximo de movimientos: ${round.maxMoves}</p>` : ''}
          <div class="g2-route-sequence">${current.queue.length ? E.sequence(current.queue, { labels: names }) : '<span class="g2-empty">Elige los primeros bloques.</span>'}</div>
          <div class="g2-palette">${round.palette.map(([id, label, kind]) => E.block(label, kind, { button: true, value: id })).join('')}</div>
          <div class="g2-program-actions">
            <button type="button" class="demo-button" data-undo ${current.queue.length && !current.done ? '' : 'disabled'}>Quitar último</button>
            <button type="button" class="green-button" data-run ${current.queue.length && !current.done ? '' : 'disabled'}>Probar ruta</button>
          </div>
        </div>
      </div>`;
      const listen = (element, handler) => element.addEventListener('click', handler, { signal: context.signal });
      const add = id => {
        if (current.done || current.queue.length >= blockLimit || !Object.hasOwn(palette, id)) return;
        current.queue.push(id);
        current.preview = null;
        render();
      };
      ui.body.querySelectorAll('button[data-block]').forEach(button => {
        button.disabled = current.done || current.queue.length >= blockLimit;
        listen(button, () => add(button.dataset.block));
        if (round.drag && !button.disabled) {
          button.draggable = true;
          button.addEventListener('dragstart', event => event.dataTransfer.setData('application/x-aula-arrow', button.dataset.block), { signal: context.signal });
        }
      });
      if (round.drag && !current.done) {
        const trail = ui.body.querySelector('.g2-route-sequence');
        trail.addEventListener('dragover', event => {
          if (event.dataTransfer.types.includes('application/x-aula-arrow')) event.preventDefault();
        }, { signal: context.signal });
        trail.addEventListener('drop', event => {
          const id = event.dataTransfer.getData('application/x-aula-arrow');
          if (id) { event.preventDefault(); add(id); }
        }, { signal: context.signal });
      }
      listen(ui.body.querySelector('[data-undo]'), () => { current.queue.pop(); current.preview = null; render(); });
      listen(ui.body.querySelector('[data-run]'), async () => {
        const run = ui.body.querySelector('[data-run]');
        const { itemCells, dryCells } = initial();
        let position = round.start, problem = '';
        let moves = 0;
        const frames = [initial()];
        for (const block of current.queue) {
          const command = palette[block].command;
          const iterations = command.whileItem ? itemCells.length : command.until ? round.width : (command.count || 1);
          for (let index = 0; index < iterations; index++) {
            if (command.until && key(position) === goal) break;
            if (command.whileItem && !itemCells.includes(key(position))) break;
            if (command.move) {
              const next = [position[0] + command.move[0], position[1] + command.move[1]];
              if (next[0] < 0 || next[1] < 0 || next[0] >= round.width || next[1] >= round.height || round.walls.some(wall => key(wall) === key(next))) {
                problem = 'El personaje encontró un obstáculo o salió del tablero.';
                break;
              }
              position = next;
              moves++;
            }
            const itemIndex = itemCells.indexOf(key(position));
            const dryIndex = dryCells.indexOf(key(position));
            if (command.collect && itemIndex >= 0) itemCells.splice(itemIndex, 1);
            else if (command.collect && !command.optional) { problem = round.pile ? 'La pila ya está vacía. Usa un bucle que se detenga cuando no quede tierra.' : 'Aquí no hay nada que recoger. Revisa ese bloque.'; break; }
            if (command.water && dryIndex >= 0) dryCells.splice(dryIndex, 1);
            frames.push(stateAt(position, itemCells, dryCells, palette[block].label));
          }
          if (problem) break;
        }
        if (!problem && round.required.some(id => !current.queue.includes(id))) problem = 'La ruta debe usar el bloque de repetición o condición indicado.';
        if (!problem && round.maxMoves && moves > round.maxMoves) problem = `Usaste ${moves} movimientos. Encuentra una ruta de ${round.maxMoves} o menos.`;
        if (!problem && (key(position) !== goal || itemCells.length || dryCells.length)) problem = 'Falta llegar a la meta o resolver una tarea del camino.';
        ui.body.querySelectorAll('button').forEach(button => { button.disabled = true; });
        const board = ui.body.querySelector('.g2-route-grid');
        const traveller = board.querySelector('.g2-route-traveller');
        const items = board.querySelectorAll('[data-route-item]');
        const dry = board.querySelectorAll('[data-route-dry]');
        const goalMarkerElement = board.querySelector('[data-route-goal]');
        for (const frame of frames) {
          if (context.signal.aborted) return;
          const cells = board.children;
          cells[frame.position[1] * round.width + frame.position[0]].append(traveller);
          for (const marker of items) {
            if (round.pile) marker.querySelector('[data-pile-count]').textContent = frame.itemCells.filter(cell => cell === marker.dataset.routeItem).length;
            else marker.hidden = !frame.itemCells.includes(marker.dataset.routeItem);
          }
          for (const marker of dry) marker.hidden = !frame.dryCells.includes(marker.dataset.routeDry);
          goalMarkerElement.hidden = frame.itemCells.includes(goal) || frame.dryCells.includes(goal);
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise(resolve => setTimeout(resolve, 75));
        }
        if (context.signal.aborted || !run.isConnected) return;
        current.preview = stateAt(position, itemCells, dryCells, problem || round.reaction || 'El personaje llegó a la meta.');
        if (problem) { context.feedback(problem, 'retry'); render(); return; }
        completeRound(current.preview.line);
      });
    }
    function renderSignal(round, current) {
      const choices = round.signal === 'keys' ? [['space', 'Espacio'], ['a', 'Tecla A']] : [['red', 'Rojo'], ['blue', 'Azul'], ['green', 'Verde']];
      ui.body.innerHTML = `<div class="g2-signal-game"><p class="g2-task">${E.escape(round.prompt)}</p>${E.art(round.art)}
        <div class="g2-choice-grid">${choices.map(([id, label]) => `<button type="button" data-signal="${id}" aria-pressed="${id === current.selected}" ${current.done ? 'disabled' : ''}>${label}</button>`).join('')}</div>
        <button type="button" class="green-button" data-send ${current.selected && !current.done ? '' : 'disabled'}>${round.signal === 'keys' ? 'Probar tecla' : 'Enviar sobre'}</button>
        <p class="g2-route-result" aria-live="polite">${current.done ? E.escape(round.response) : ''}</p></div>`;
      function test(event) {
        if (current.done || context.paused()) return;
        if (event !== current.selected || event !== round.target) {
          context.feedback('El personaje quedó quieto. Revisa qué señal espera.', 'retry');
          return;
        }
        completeRound(round.response);
      }
      ui.body.querySelectorAll('[data-signal]').forEach(button => button.addEventListener('click', () => {
        current.selected = button.dataset.signal; render();
      }, { signal: context.signal }));
      ui.body.querySelector('[data-send]').addEventListener('click', () => test(current.selected), { signal: context.signal });
      if (round.signal === 'keys' && !signalRounds.has(current)) {
        // The listener is per round, even though the controls are rebuilt.
        signalRounds.add(current);
        document.addEventListener('keydown', event => {
          if (child() !== current || !current.selected || event.target?.matches('button,input')) return;
          if (event.key === ' ' || event.key.toLocaleLowerCase('es') === 'a') { event.preventDefault(); test(event.key === ' ' ? 'space' : 'a'); }
        }, { signal: context.signal });
      }
    }
    function renderOcean(round, current) {
      const training = [['🐟', 'Pez gris', 0, 0], ['🥫', 'Lata gris', 1, 0], ['🐠', 'Pez naranja', 0, 1], ['🧴', 'Botella naranja', 1, 1]];
      const test = [['🐡', 'Pez redondo', 0, 2], ['🛍️', 'Bolsa flotante', 1, 2]];
      current.labels ??= [];
      const item = training[current.labels.length];
      const category = ['Pez', 'Residuo'];
      const predict = ([, , shape, color]) => {
        const distance = ([, , sampleShape, sampleColor]) => 2 * Number(shape !== sampleShape) + Number(color !== sampleColor);
        let nearest = 0;
        for (let index = 1; index < training.length; index++) if (distance(training[index]) < distance(training[nearest])) nearest = index;
        return current.labels[nearest];
      };
      ui.body.innerHTML = `<div class="g2-ocean-game"><p class="g2-task">${E.escape(round.prompt)}</p>
        ${item ? `<div class="g2-ocean-card"><span aria-hidden="true">${item[0]}</span><strong>${item[1]}</strong></div>
        <div class="g2-choice-grid">${category.map((name, value) => `<button type="button" data-label="${value}">${name}</button>`).join('')}</div>
        <p>Ejemplos enseñados: ${current.labels.length} de ${training.length}</p>` :
        `<div class="g2-ocean-tests">${test.map(example => `<div class="g2-ocean-card"><span aria-hidden="true">${example[0]}</span><strong>${example[1]}</strong><small>${current.tested ? category[predict(example)] : 'Por comprobar'}</small></div>`).join('')}</div>
        <div class="g2-program-actions"><button type="button" class="demo-button" data-retrain ${current.done ? 'disabled' : ''}>Cambiar ejemplos</button><button type="button" class="green-button" data-test ${current.done ? 'disabled' : ''}>Probar con objetos nuevos</button></div>`}
      </div>`;
      ui.body.querySelectorAll('[data-label]').forEach(button => button.addEventListener('click', () => { current.labels.push(+button.dataset.label); render(); }, { signal: context.signal }));
      ui.body.querySelector('[data-test]')?.addEventListener('click', () => {
        current.tested = true;
        const trainedCorrectly = training.every((sample, index) => sample[2] === current.labels[index]);
        if (trainedCorrectly && test.every(example => predict(example) === example[2])) completeRound('El modelo usó los ejemplos para reconocer objetos nuevos.');
        else { context.feedback('Hay etiquetas que no coinciden con los ejemplos. Revísalas y vuelve a entrenar.', 'retry'); render(); }
      }, { signal: context.signal });
      ui.body.querySelector('[data-retrain]')?.addEventListener('click', () => {
        current.labels = []; current.tested = false; context.feedback(''); render();
      }, { signal: context.signal });
    }
    function render() {
      const round = rounds[state.round], current = child(); progress(); toolbar(ui, '', null, context.signal);
      const extension = window.SecondGradeExtensions?.[round.type];
      if (extension) extension({ round, current, body: ui.body, context, render, completeRound });
      else ({ choice: renderChoice, match: renderMatch, memory: renderMemory, sort: renderSort, order: renderOrder, program: renderProgram,
        nested: renderNested, design: renderDesign, evidence: renderEvidence, route: renderRoute, signal: renderSignal, ocean: renderOcean }[round.type])(round, current);
      nextControl();
    }
    render();
  }
  for (const id of Object.keys(S.games)) C[id] = (root, context) => run(id, root, context);
  for (const [id, stations] of Object.entries(S.finals)) C[`g2-final-${id}`] = (root, context) => G.runFinal(root, context, stations);
})();
