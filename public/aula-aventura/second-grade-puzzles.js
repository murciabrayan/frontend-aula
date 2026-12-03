'use strict';
(() => {
  const E = window.SecondGrade;

  function lineCells(from, to, size) {
    const ax = from % size, ay = Math.floor(from / size);
    const bx = to % size, by = Math.floor(to / size);
    const dx = bx - ax, dy = by - ay;
    if (dx && dy) return [];
    const length = Math.abs(dx || dy) + 1;
    return Array.from({ length }, (_, index) => (ay + index * Math.sign(dy)) * size + ax + index * Math.sign(dx));
  }

  function wordSearch({ round, current, body, context, render, completeRound }) {
    current.found ??= {};
    const size = round.rows[0].length, letters = round.rows.join('');
    const locked = () => current.done || context.paused() || context.signal.aborted;
    const foundCells = new Set(Object.values(current.found).flat());
    body.innerHTML = `<div class="g2-search-layout">
      <div class="g2-search-grid" role="group" aria-label="Sopa de letras, siete columnas y siete filas" style="--g2-letters:${size}">
        ${[...letters].map((letter, index) => `<button type="button" data-letter-cell="${index}" class="${foundCells.has(index) ? 'is-found' : ''} ${current.anchor === index ? 'is-anchor' : ''}" aria-label="${letter}, fila ${Math.floor(index / size) + 1}, columna ${index % size + 1}" ${current.done ? 'disabled' : ''}>${letter}</button>`).join('')}
      </div>
      <div class="g2-search-hints"><p class="g2-task">${E.escape(round.prompt)}</p><ul>${round.words.map(([word, description, art]) => `<li class="${current.found[word] ? 'is-found' : ''}">${E.art(art)}<span><strong>${word}</strong><small>${E.escape(description)}</small></span>${current.found[word] ? '<b aria-label="Encontrada">✓</b>' : ''}</li>`).join('')}</ul></div>
    </div>`;
    const grid = body.querySelector('.g2-search-grid');
    const signal = { signal: context.signal };
    let pointer;
    const cellIndex = node => {
      const cell = node?.closest?.('[data-letter-cell]');
      return grid.contains(cell) ? Number(cell.dataset.letterCell) : undefined;
    };
    const highlight = cells => grid.querySelectorAll('button').forEach((cell, index) => {
      cell.classList.toggle('is-tracing', cells.includes(index));
    });
    function check(from, to) {
      delete current.anchor;
      const path = lineCells(from, to, size);
      const word = path.map(index => letters[index]).join('');
      const match = round.words.find(([name]) => name === word || name === [...word].reverse().join(''));
      if (!match || current.found[match[0]]) {
        context.feedback(match ? 'Ya encontraste esa palabra. Busca una de las que faltan.' : 'Busca una palabra en línea recta. Mira las pistas y vuelve a probar.', 'retry');
        render(); return;
      }
      const [name, clue] = match;
      current.found[name] = path;
      if (Object.keys(current.found).length === round.words.length) completeRound('¡Encontraste las cinco palabras!');
      else { context.feedback(`${name}: ${clue}`, 'correct'); render(); }
    }
    function select(index) {
      if (current.anchor === undefined) {
        current.anchor = index;
        grid.querySelector(`[data-letter-cell="${index}"]`).classList.add('is-anchor');
        context.feedback('Ahora elige la última letra de la palabra.');
      } else if (current.anchor === index) {
        delete current.anchor;
        grid.querySelector(`[data-letter-cell="${index}"]`).classList.remove('is-anchor');
        context.feedback('Elige otra letra para empezar.');
      } else check(current.anchor, index);
    }
    grid.addEventListener('pointerdown', event => {
      const index = cellIndex(event.target);
      if (locked() || pointer || index === undefined || event.button !== 0) return;
      pointer = { id: event.pointerId, from: index, to: index };
      grid.setPointerCapture(event.pointerId);
    }, signal);
    grid.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) return;
      const index = cellIndex(document.elementFromPoint(event.clientX, event.clientY));
      if (index !== undefined) { pointer.to = index; highlight(lineCells(pointer.from, index, size)); }
    }, signal);
    grid.addEventListener('pointerup', event => {
      if (pointer?.id !== event.pointerId) return;
      const { from, to } = pointer;
      pointer = undefined;
      highlight([]);
      if (locked()) return;
      if (from === to) select(from);
      else check(from, to);
    }, signal);
    grid.addEventListener('pointercancel', () => { pointer = undefined; highlight([]); }, signal);
    grid.addEventListener('click', event => {
      const index = cellIndex(event.target);
      if (!locked() && event.detail === 0 && index !== undefined) select(index);
    }, signal);
  }

  function kitPuzzle({ round, current, body, context, render, completeRound }) {
    current.placed ??= [];
    const solved = current.placed.length === 6;
    const locked = () => current.done || context.paused() || context.signal.aborted;
    const trayOrder = [4, 2, 0, 5, 3, 1];
    const image = index => `<span class="g2-kit-cut" data-piece-image="${index}" aria-hidden="true"></span>`;
    const slotLabel = index => `${index < 3 ? 'Arriba' : 'Abajo'}, columna ${index % 3 + 1}`;
    const toolLabels = round.tools.map(([art, name, description]) => `<li>${E.art(art)}<span><strong>${E.escape(name)}</strong><small>${E.escape(description)}</small></span></li>`).join('');
    body.innerHTML = `<div class="g2-kit-layout">
      <div><p class="g2-task">${E.escape(round.prompt)}</p><div class="g2-kit-board" role="group" aria-label="Tablero de seis piezas">${Array.from({ length: 6 }, (_, index) => `<button type="button" data-kit-slot="${index}" aria-label="${slotLabel(index)}${current.placed.includes(index) ? ', lista' : ''}" ${current.placed.includes(index) || solved ? 'disabled' : ''}>${current.placed.includes(index) ? image(index) : '<span aria-hidden="true">+</span>'}</button>`).join('')}</div>
      <p class="g2-kit-count">${current.placed.length} de 6 piezas colocadas</p></div>
      <div class="g2-kit-side">${solved ? `<ul class="g2-kit-tools">${toolLabels}</ul><p class="g2-task">${E.escape(round.question)}</p><div class="g2-kit-options">${round.answers.map((answer, index) => `<button type="button" class="demo-button" data-kit-answer="${index}" ${current.done ? 'disabled' : ''}>${E.escape(answer)}</button>`).join('')}</div>` :
    `<p>Elige una pieza y toca su lugar en el tablero. También puedes arrastrarla.</p><div class="g2-kit-tray" role="group" aria-label="Piezas disponibles">${trayOrder.filter(index => !current.placed.includes(index)).map((index, display) => `<button type="button" aria-pressed="${current.selected === index}" aria-label="Pieza disponible ${display + 1}" data-kit-piece="${index}">${image(index)}</button>`).join('')}</div>`}</div>
    </div>`;
    const signal = { signal: context.signal };
    const layout = body.querySelector('.g2-kit-layout');
    let pointer;
    function select(control) {
      current.selected = Number(control.dataset.kitPiece);
      body.querySelectorAll('[data-kit-piece]').forEach(piece => piece.setAttribute('aria-pressed', String(piece === control)));
    }
    function place(piece, slot) {
      if (locked() || !trayOrder.includes(piece) || current.placed.includes(piece)) return;
      if (piece !== slot) { context.feedback('Esa mitad va en otro lugar. Busca dónde encaja el dibujo.', 'retry'); return; }
      current.placed.push(piece);
      delete current.selected;
      context.feedback(current.placed.length === 6 ? '¡Armaste el kit! Lee el caso y elige una acción segura.' : '¡Encajó! Elige otra pieza.', 'correct');
      render();
      body.querySelector('[data-kit-piece], [data-kit-answer]')?.focus({ preventScroll: true });
    }
    layout.addEventListener('click', event => {
      if (locked()) return;
      const control = event.target.closest('button');
      if (!control) return;
      const { kitPiece, kitSlot, kitAnswer } = control.dataset;
      if (kitPiece !== undefined) select(control);
      else if (kitSlot !== undefined) {
        if (current.selected === undefined) context.feedback('Elige una pieza de la bandeja.');
        else place(current.selected, Number(kitSlot));
      } else if (kitAnswer !== undefined) {
        if (Number(kitAnswer) === round.answer) completeRound('Usaste el kit para detenerte, cuidar tus datos y pedir ayuda.');
        else context.feedback('La alarma reconoce el secreto. Usa la brújula para elegir cómo pedir ayuda.', 'retry');
      }
    }, signal);
    const slotAt = event => document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-kit-slot]:not([disabled])');
    layout.addEventListener('pointerdown', event => {
      const piece = event.target.closest('[data-kit-piece]');
      if (locked() || pointer || !piece || event.button !== 0) return;
      select(piece);
      pointer = { id: event.pointerId, piece: Number(piece.dataset.kitPiece) };
      layout.setPointerCapture(event.pointerId);
    }, signal);
    layout.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) return;
      const over = slotAt(event);
      body.querySelectorAll('[data-kit-slot]').forEach(slot => slot.classList.toggle('is-drop-target', slot === over));
    }, signal);
    function resetPointer() {
      pointer = undefined;
      body.querySelector('.is-drop-target')?.classList.remove('is-drop-target');
    }
    layout.addEventListener('pointerup', event => {
      if (pointer?.id !== event.pointerId) return;
      const { piece } = pointer;
      const slot = slotAt(event);
      resetPointer();
      if (slot) place(piece, Number(slot.dataset.kitSlot));
    }, signal);
    layout.addEventListener('pointercancel', resetPointer, signal);
  }

  window.SecondGradeExtensions = { ...window.SecondGradeExtensions, wordSearch, kitPuzzle };
})();
