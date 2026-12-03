'use strict';
(() => {
  const E = window.SecondGrade;
  const directions = { ArrowLeft: ['←', 'Izquierda', -1, 0], ArrowUp: ['↑', 'Arriba', 0, -1],
    ArrowDown: ['↓', 'Abajo', 0, 1], ArrowRight: ['→', 'Derecha', 1, 0], ' ': ['␣', 'Espacio', 0, 0],
    Click: ['Clic', 'Clic', 0, 0] };
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = layer => prefersReducedMotion.matches || !!layer.closest('.motion-reduced, .reduce-motion');
  let synth;

  function stage(game, markup, theme = '') {
    game.body.innerHTML = `<section class="robot-game ${theme}"><p class="g2-task">${E.escape(game.round.prompt)}</p>${markup}</section>`;
    return game.body.firstElementChild;
  }

  function listen(game, key, down, up) {
    const { context, body } = game;
    const layer = body.firstElementChild;
    const stop = new AbortController();
    context.signal.addEventListener('abort', () => stop.abort(), { once: true });
    for (const [type, handler] of [['keydown', down], ['keyup', up]]) {
      if (!handler) continue;
      document.addEventListener(type, event => {
        if (!layer.isConnected) { stop.abort(); return; }
        if (context.paused() || game.current.done || event.ctrlKey || event.altKey || event.metaKey ||
          event.target.closest?.('input, textarea, select, [contenteditable]') || !key(event.key)) return;
        if (event.key === ' ' && event.target.closest?.('button:not([data-robot-space])')) return;
        event.preventDefault();
        if (!event.repeat) handler(event.key);
      }, { signal: stop.signal });
    }
  }

  function message(layer, line) { layer.querySelector('[data-robot-feedback]').textContent = line; }
  const feedback = '<p class="robot-feedback" data-robot-feedback role="status"></p>';
  const keyFace = key => `<kbd title="${directions[key][1]}">${directions[key][0]}</kbd>`;
  const pressed = item => item ? 'true' : 'false';
  const everydayArt = (id, symbol) => {
    return ['book', 'pencil', 'phone', 'flashlight', 'leaf'].includes(id)
      ? `<span class="robot-objects robot-object-${id}" aria-hidden="true"></span>` : E.art(id, { symbol });
  };

  function assemble(game) {
    const { round, current } = game;
    current.placed ??= [];
    const pieces = E.shuffle(round.parts);
    const slots = current.slots ??= E.shuffle(round.parts);
    const layer = stage(game, `<div class="robot-assembly"><div class="robot-piece-tray" aria-label="Piezas">${pieces.map(([id, label,, art]) =>
      `<button type="button" data-piece="${id}" draggable="true" ${current.placed.includes(id) ? 'disabled' : ''} aria-pressed="${pressed(current.selected === id)}">${E.art(art)}<strong>${label}</strong></button>`).join('')}</div>
      <div class="robot-assembly-board" aria-label="Lugar de cada pieza">${slots.map(([id, label, purpose, art]) =>
      `<button type="button" data-slot="${id}" ${current.placed.includes(id) ? 'disabled' : ''}>${current.placed.includes(id) ? E.art(art) + '<strong>' + label + '</strong>' : purpose}</button>`).join('')}</div></div>${feedback}`);
    const tray = layer.querySelectorAll('[data-piece]');
    function select(id) {
      current.selected = id;
      for (const button of tray) button.setAttribute('aria-pressed', pressed(button.dataset.piece === id));
      message(layer, 'Ahora toca el lugar donde trabaja esa pieza.');
    }
    function place(id) {
      if (!current.selected) { message(layer, 'Primero elige una pieza.'); return; }
      if (current.selected !== id) { message(layer, 'Ese trabajo lo hace otra pieza. Busca dónde encaja.'); return; }
      current.placed.push(id);
      current.selected = null;
      if (current.placed.length === round.parts.length) { game.completeRound('Cada pieza está en su lugar.'); return; }
      game.render();
      const refreshed = game.body.firstElementChild;
      message(refreshed, `Piezas colocadas: ${current.placed.length} de ${round.parts.length}.`);
      refreshed.querySelector('[data-piece]:enabled')?.focus({ preventScroll: true });
    }
    for (const button of tray) {
      button.onclick = () => select(button.dataset.piece);
      button.ondragstart = event => { select(button.dataset.piece); event.dataTransfer.setData('text/plain', button.dataset.piece); };
    }
    for (const slot of layer.querySelectorAll('[data-slot]')) {
      slot.onclick = () => place(slot.dataset.slot);
      slot.ondragover = event => { if (!slot.disabled) event.preventDefault(); };
      slot.ondrop = event => { event.preventDefault(); if (!slot.disabled) place(slot.dataset.slot); };
    }
  }

  function circuit(game) {
    const { round, current } = game;
    if (round.mode === 'board') {
      const ports = [['USB', 'Computador'], ['Tierra', 'Contacto común'], ['Espacio', 'Botón']];
      current.ports ??= {};
      const layer = stage(game, `<div class="robot-circuit"><div class="robot-circuit-board" aria-label="Placa simulada">
        ${ports.map(([key, label]) => `<button type="button" data-port="${key}" aria-pressed="${pressed(current.ports[key])}" ${current.done ? 'disabled' : ''}>${E.art('clip-lead')}<strong>${key}</strong><small>${label}</small></button>`).join('')}</div>
        <button type="button" class="robot-main" data-robot-space ${current.done ? 'disabled' : ''}>${keyFace(' ')} Probar Espacio</button></div>${feedback}`);
      for (const button of layer.querySelectorAll('[data-port]')) button.onclick = () => {
        const key = button.dataset.port;
        current.ports[key] = !current.ports[key];
        button.setAttribute('aria-pressed', pressed(current.ports[key]));
        message(layer, key + (current.ports[key] ? ' conectado.' : ' desconectado.'));
        if (ports.every(([port]) => current.ports[port])) layer.querySelector('[data-robot-space]').focus({ preventScroll: true });
      };
      const test = () => {
        const missing = ports.find(([key]) => !current.ports[key]);
        if (missing) { message(layer, 'Todavía falta conectar ' + missing[0] + '.'); return; }
        game.completeRound('El computador recibió Espacio.');
      };
      layer.querySelector('[data-robot-space]').onclick = test;
      listen(game, key => key === ' ', test);
      return;
    }
    const layer = stage(game, `<div class="robot-switch ${current.done ? 'is-tested' : ''}">
      <div class="robot-switch-material" aria-hidden="true"><span></span><span></span><span></span></div>
      <strong data-switch-label>${current.done ? 'Botón suelto' : 'Circuito abierto'}</strong>
      <button type="button" class="robot-main" data-robot-space ${current.done ? 'disabled' : ''}>${keyFace(' ')} Presiona y suelta</button></div>${feedback}`);
    const target = layer.querySelector('[data-robot-space]');
    let down = false;
    function press() {
      if (game.context.paused() || current.done) return;
      down = true;
      target.setAttribute('aria-pressed', 'true');
      target.parentElement.classList.add('is-pressed');
      layer.querySelector('[data-switch-label]').textContent = 'Circuito cerrado · llegó la señal';
    }
    function release() {
      if (!down || game.context.paused()) return;
      down = false;
      game.completeRound('Juntaste los contactos y los volviste a separar.');
    }
    target.onpointerdown = event => { target.setPointerCapture(event.pointerId); press(); };
    target.onpointerup = release;
    target.onpointercancel = () => {
      down = false; target.setAttribute('aria-pressed', 'false');
      target.parentElement.classList.remove('is-pressed');
      layer.querySelector('[data-switch-label]').textContent = 'Circuito abierto';
    };
    target.onclick = event => { if (!event.detail) { press(); release(); } };
    listen(game, key => key === ' ', press, release);
  }

  function maze(game) {
    const { round, current } = game;
    const width = round.rows[0].length, cells = [...round.rows.join('')], total = cells.filter(cell => cell === 'C').length;
    current.position ??= cells.indexOf('A');
    current.collected ??= [];
    const label = game.round.actor === 'astronaut' ? 'Luna' : 'Taller';
    const layer = stage(game, `<div class="robot-maze-board" data-land="${label}" style="--columns:${width};--rows:${round.rows.length}" aria-label="Camino. Usa las flechas o los botones.">
      ${cells.map((cell, index) => `<span class="robot-tile tile-${cell}" ${current.collected.includes(index) ? 'data-collected' : ''}>${
        cell === 'M' ? E.art(round.goal) + '<b>B</b>' : cell === 'C' ? E.art(round.item, { symbol: round.itemSymbol }) : cell === 'A' ? '<b>A</b>' :
        cell === 'X' && label === 'Luna' ? '<i class="robot-alien" role="img" aria-label="Extraterrestre"><span></span></i>' : cell === 'X' ? '<i aria-label="Obstáculo"></i>' : ''}</span>`).join('')}
      <div class="robot-traveller">${E.art(round.actor)}</div></div>
      <div class="robot-controls" aria-label="Flechas de movimiento">${Object.keys(directions).slice(0, 4).map(key =>
      `<button type="button" data-direction="${key}" aria-label="${directions[key][1]}" ${current.done ? 'disabled' : ''}>${keyFace(key)}</button>`).join('')}</div>${feedback}`);
    const traveller = layer.querySelector('.robot-traveller');
    const tiles = layer.querySelectorAll('.robot-tile');
    function moveTo(index) {
      traveller.style.setProperty('--x', index % width);
      traveller.style.setProperty('--y', Math.floor(index / width));
    }
    moveTo(current.position);
    function move(key) {
      if (current.done || current.arriving || game.context.paused()) return;
      const [glyph,, dx, dy] = directions[key];
      const x = current.position % width + dx, y = Math.floor(current.position / width) + dy;
      const next = y * width + x;
      if (x < 0 || x >= width || y < 0 || y >= round.rows.length || cells[next] === 'X') {
        message(layer, cells[next] === 'X' && label === 'Luna'
          ? glyph + ' · Ahí hay un extraterrestre. Busca un camino libre.'
          : glyph + ' · Ese paso está bloqueado. Prueba otra flecha.');
        return;
      }
      current.position = next;
      moveTo(next);
      if (cells[next] === 'C' && !current.collected.includes(next)) {
        current.collected.push(next);
        tiles[next].setAttribute('data-collected', '');
      }
      const collected = current.collected.length;
      if (cells[next] === 'M') {
        if (collected === total) {
          current.arriving = true;
          setTimeout(() => {
            current.arriving = false;
            if (layer.isConnected && !game.context.signal.aborted) game.completeRound('¡Llegaste a la meta!');
          }, 180);
          return;
        }
        message(layer, 'Ya encontraste la meta. Recoge lo que falta.');
        return;
      }
      message(layer, total ? `${glyph} · ${round.itemLabel || 'Materiales'}: ${collected} de ${total}.` : glyph + ' · El personaje se movió.');
    }
    for (const button of layer.querySelectorAll('[data-direction]')) button.onclick = () => move(button.dataset.direction);
    listen(game, key => key.startsWith('Arrow'), move);
  }

  function sound(tone) {
    if (typeof tone === 'string') {
      const audio = new Audio(tone);
      audio.volume = 0.65;
      audio.play().catch(() => {});
      return () => audio.pause();
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return () => {};
    synth ??= new AudioContext();
    if (synth.state === 'suspended') synth.resume().catch(() => {});
    const note = synth.createOscillator(), volume = synth.createGain(), time = synth.currentTime;
    const { from, to, wave = 'sine', duration = .45 } = typeof tone === 'number' ? { from: tone } : tone;
    note.type = wave;
    note.frequency.setValueAtTime(from, time);
    if (to) note.frequency.exponentialRampToValueAtTime(to, time + duration * .9);
    volume.gain.setValueAtTime(wave === 'sine' ? .125 : .075, time);
    volume.gain.exponentialRampToValueAtTime(.001, time + duration - .02);
    note.connect(volume).connect(synth.destination);
    note.start(time); note.stop(time + duration);
    return () => { try { note.stop(); } catch {} };
  }

  function soundButtons(pads, disabled) {
    return `<div class="robot-sound-pads" style="--pads:${pads.length}">${pads.map(([key, name, art], index) =>
      `<button type="button" data-sound="${index}" data-robot-space ${disabled ? 'disabled' : ''}>${E.art(art)}
      <span>${keyFace(key)} <strong>${E.escape(name)}</strong></span></button>`).join('')}</div>`;
  }

  function lightSoundButton(buttons, index) {
    buttons.forEach(button => button.classList.remove('is-playing'));
    void buttons[index].offsetWidth;
    buttons[index].classList.add('is-playing');
  }

  function sounds(game) {
    const { round, current } = game;
    let stopSound = () => {};
    let timeout;
    current.index ??= 0;
    const nameOf = key => round.pads.find(pad => pad[0] === key)[1];
    const safari = round.theme === 'savanna';
    const layer = stage(game, `<div class="robot-pattern" aria-label="Secuencia de sonidos">${round.pattern.map((key, index) =>
      `<span data-beat="${index}" class="${index < current.index ? 'is-played' : index === current.index ? 'is-next' : ''}">${keyFace(key)}<strong>${nameOf(key)}</strong></span>`).join('')}</div>
      ${soundButtons(round.pads, current.done)}
      ${round.theme === 'music' || safari ? `<button type="button" class="robot-main" data-start-pattern>${safari ? 'Empezar la secuencia' : 'Empezar la melodía'}</button>` : ''}${feedback}`, round.theme);
    const prepare = layer.querySelector('[data-start-pattern]');
    if (prepare && (current.started || current.done)) prepare.hidden = true;
    if (prepare && !prepare.hidden) message(layer, safari
      ? 'En la prueba libre, cada animal se anima y suena una señal. Después, sigue el orden de las tarjetas.'
      : 'Toca las notas para escucharlas. Cuando estés listo, empieza la melodía.');
    if (prepare) prepare.onclick = () => { current.started = true; prepare.hidden = true; message(layer, 'Empieza por la tarjeta dorada.'); };
    const buttons = [...layer.querySelectorAll('[data-sound]')];
    function play(key) {
      if (game.context.paused() || current.done || current.finishing) return;
      const index = round.pads.findIndex(pad => pad[0] === key);
      if (index < 0) return;
      stopSound();
      stopSound = sound(round.pads[index][3]);
      lightSoundButton(buttons, index);
      const response = safari ? `Se animó: ${nameOf(key)}.` : `Sonó ${nameOf(key)}.`;
      if (prepare && !current.started) { message(layer, response); return; }
      if (key !== round.pattern[current.index]) { message(layer, response + ' Busca la tarjeta dorada.'); return; }
      layer.querySelectorAll('[data-beat]')[current.index].className = 'is-played';
      current.index++;
      message(layer, response);
      if (current.index === round.pattern.length) {
        current.finishing = true;
        timeout = setTimeout(() => {
          if (layer.isConnected) game.completeRound(safari ? 'Activaste las cinco figuras en orden.' : 'Las teclas sonaron en el orden indicado.');
        }, 520);
        return;
      }
      layer.querySelectorAll('[data-beat]')[current.index].className = 'is-next';
    }
    buttons.forEach((button, index) => { button.onclick = () => play(round.pads[index][0]); });
    listen(game, key => round.pads.some(pad => pad[0] === key), play);
    game.context.signal.addEventListener('abort', () => {
      stopSound(); clearTimeout(timeout);
      if (current.finishing && !current.done) { current.index--; current.finishing = false; }
    }, { once: true });
  }

  function devicePick(game) {
    const { round, current, context } = game;
    const total = round.items.filter(item => item[2]).length;
    current.devices ??= [];
    const scene = round.photo ? `<img class="rb2-detective-scene" src="${E.escape(round.photo)}" alt="Sala con lámpara, monitor, torre, reloj, cuaderno y balón">` : '';
    const layer = stage(game, `${scene}<div class="robot-device-pick">${round.items.map(([id, name,, symbol], index) =>
      `<button type="button" data-device="${index}" aria-pressed="${pressed(current.devices.includes(index))}" ${current.done ? 'disabled' : ''}>
        ${everydayArt(id, symbol)}<strong>${E.escape(name)}</strong></button>`).join('')}</div>
      <button type="button" class="robot-main" data-check-device ${current.done ? 'disabled' : ''}>Comprobar selección</button>${feedback}`);
    const buttons = layer.querySelectorAll('[data-device]');
    for (const button of buttons) button.addEventListener('click', () => {
      if (context.paused() || current.done) return;
      const index = Number(button.dataset.device);
      if (current.devices.includes(index)) current.devices = current.devices.filter(item => item !== index);
      else current.devices.push(index);
      button.setAttribute('aria-pressed', pressed(current.devices.includes(index)));
      message(layer, `Seleccionados: ${current.devices.length} de ${total}.`);
    }, { signal: context.signal });
    layer.querySelector('[data-check-device]').addEventListener('click', () => {
      if (context.paused() || current.done) return;
      if (current.devices.length !== total) { message(layer, `Elige ${total} tarjetas para comprobar.`); return; }
      if (current.devices.some(index => !round.items[index][2])) { message(layer, round.check || 'Revisa si todos pueden enviar algo al computador.'); return; }
      game.completeRound(round.success || 'El teclado, el mouse y la placa pueden enviar señales al computador.');
    }, { signal: context.signal });
  }

  function buttonCards(game) {
    const { round, current, context } = game;
    current.cardIndex ??= 0;
    const [id, name, hasButton] = round.cards[Math.min(current.cardIndex, round.cards.length - 1)];
    const layer = stage(game, `<p class="robot-score">Tarjetas: ${Math.min(current.cardIndex + 1, round.cards.length)} de ${round.cards.length}</p>
      <div class="robot-button-card">${everydayArt(id)}<strong>${E.escape(name)}</strong></div>
      <div class="robot-controls">
        <button type="button" data-has-button="no" ${current.done ? 'disabled' : ''}>← No</button>
        <button type="button" data-has-button="yes" ${current.done ? 'disabled' : ''}>Sí →</button>
      </div>${feedback}`);
    function answer(value) {
      if (current.done || context.paused()) return;
      if (hasButton !== value) { message(layer, 'Mira el objeto. ¿Necesitas pulsar algún botón para usarlo?'); return; }
      if (++current.cardIndex === round.cards.length) { game.completeRound('Encontraste cuáles aparatos usan botones.'); return; }
      game.render();
    }
    layer.querySelector('[data-has-button=no]').onclick = () => answer(false);
    layer.querySelector('[data-has-button=yes]').onclick = () => answer(true);
    listen(game, key => key === 'ArrowLeft' || key === 'ArrowRight', key => answer(key === 'ArrowRight'));
    const card = layer.querySelector('.robot-button-card');
    let start;
    card.onpointerdown = event => { start = event.clientX; card.setPointerCapture(event.pointerId); };
    card.onpointerup = event => {
      const distance = event.clientX - start; start = undefined;
      if (Math.abs(distance) >= 36) answer(distance > 0);
    };
    card.onpointercancel = () => { start = undefined; };
  }

  function timedGame(game) {
    const { round, current, context } = game;
    const hoop = round.type === 'robot-hoop';
    current.score ??= 0;
    const layer = stage(game, `<div class="robot-timed-scene ${hoop ? 'hoop-game' : 'jump-game'}">
      <output class="robot-score">${hoop ? 'Canastas' : 'Saltos'} <strong>${current.score} de ${round.count}</strong></output>
      <div class="robot-track"><span class="robot-mark"></span>${hoop ? '<span class="robot-aim-line" aria-hidden="true"></span>' : ''}<span class="robot-moving">${E.art(hoop ? 'basketball' : 'battery-pack')}</span>
      <span class="robot-player">${E.art(hoop ? 'hoop' : 'astronaut')}</span>
      ${hoop ? '' : '<span class="robot-portal" role="img" aria-label="Portal"></span>'}</div>
      <div class="robot-timed-buttons"><button type="button" class="robot-main" data-play ${current.done ? 'disabled' : ''}>Empezar</button>
      ${hoop && !round.digitalOnly && !current.done ? '<button type="button" class="robot-main" data-physical-hoop>Usar canasta real</button>' : ''}
      <button type="button" class="robot-main" data-robot-space disabled>${keyFace(' ')} ${hoop ? 'Lanzar' : 'Saltar'}</button></div></div>${feedback}`);
    if (current.done) return;
    const start = layer.querySelector('[data-play]'), act = layer.querySelector('[data-robot-space]');
    const track = layer.querySelector('.robot-track'), physical = layer.querySelector('[data-physical-hoop]');
    let physicalHoop = false;
    let started = false, ready = false, restarting = false, p = 0, frame = 0, lastFrame = 0, elapsed = 0, result;
    function tick(time) {
      if (!layer.isConnected || context.signal.aborted || current.done) return;
      if (!context.paused()) elapsed += Math.min(50, time - lastFrame || 0);
      lastFrame = time;
      if (!restarting) {
        const phase = (elapsed / 1800) % 2;
        p = physicalHoop || reducedMotion(layer) ? 0.67 : hoop ? (phase <= 1 ? phase : 2 - phase) : Math.min(0.67, elapsed / 1500);
        ready = p >= 0.54 && p <= 0.80;
        track.style.setProperty('--position', p);
        track.classList.toggle('is-ready', ready);
      }
      frame = requestAnimationFrame(tick);
    }
    function launch() {
      if (!started || restarting || context.paused() || current.done) return;
      if (!ready) { message(layer, hoop ? 'Espera a que la línea apunte al aro y se ponga verde.' : 'Espera a que la figura entre en la franja dorada.'); return; }
      restarting = true;
      act.disabled = true;
      track.classList.add('is-action');
      current.score++;
      layer.querySelector('.robot-score strong').textContent = `${current.score} de ${round.count}`;
      message(layer, hoop ? '¡Canasta!' : current.score === round.count ? '¡Llegaste al portal!' : '¡Saltaste sobre el obstáculo!');
      result = setTimeout(() => {
        if (!layer.isConnected) return;
        if (current.score === round.count) { game.completeRound(hoop ? `Encestaste ${round.count} veces.` : 'Superaste los tres obstáculos.'); return; }
        track.classList.remove('is-action', 'is-ready');
        restarting = false; elapsed = 0; ready = false; act.disabled = false;
        act.focus({ preventScroll: true });
      }, reducedMotion(layer) ? 100 : 650);
    }
    function begin() {
      started = true; start.hidden = true; act.disabled = false;
      if (physical) physical.hidden = true;
      act.focus({ preventScroll: true });
      message(layer, physicalHoop ? 'Encesta con la pelota. Cada señal de Espacio sumará un punto.' :
        hoop ? 'Lanza cuando la línea apunte al aro y se ponga verde.' : 'Espera el obstáculo en la franja dorada.');
      frame = requestAnimationFrame(tick);
    }
    start.onclick = begin;
    if (physical) physical.onclick = () => { physicalHoop = true; begin(); };
    act.onclick = launch;
    listen(game, key => key === ' ', launch);
    context.signal.addEventListener('abort', () => {
      cancelAnimationFrame(frame);
      clearTimeout(result);
      if (!current.done && current.score === round.count) current.score--;
    }, { once: true });
  }

  function catchFruit(game) {
    const { round, current, context } = game;
    current.caught ??= 0;
    current.basket ??= 1;
    const [column, fruit, name] = round.drops[Math.min(current.caught, round.drops.length - 1)];
    const layer = stage(game, `<div class="robot-orchard" style="--fruit-column:${column};--basket-column:${current.basket}">
      <output class="robot-score">Frutas: ${current.caught} de ${round.drops.length}</output>
      <div class="robot-orchard-court"><div class="robot-fruit">${E.art(fruit)}</div><div class="robot-basket">${E.art('basket')}</div></div>
      <div class="robot-controls"><button type="button" data-catch-direction="ArrowLeft" aria-label="Izquierda">${keyFace('ArrowLeft')}</button>
      <button type="button" data-catch-direction="ArrowRight" aria-label="Derecha">${keyFace('ArrowRight')}</button></div></div>${feedback}`);
    if (current.done) { layer.querySelectorAll('button').forEach(button => button.disabled = true); return; }
    const orchard = layer.querySelector('.robot-orchard');
    const court = layer.querySelector('.robot-orchard-court');
    let ready = reducedMotion(layer);
    let timer;
    function checkCatch() {
      if (!ready || context.paused() || column !== current.basket) return;
      if (++current.caught === round.drops.length) { game.completeRound('¡Todas las frutas llegaron a la canasta!'); return; }
      game.render();
      message(game.body.firstElementChild, `${name} en la canasta. Busca la siguiente fruta.`);
    }
    const move = key => {
      if (context.paused()) return;
      current.basket = Math.max(0, Math.min(3, current.basket + directions[key][2]));
      orchard.style.setProperty('--basket-column', current.basket);
      checkCatch();
    };
    for (const button of layer.querySelectorAll('[data-catch-direction]')) button.onclick = () => move(button.dataset.catchDirection);
    listen(game, key => key === 'ArrowLeft' || key === 'ArrowRight', move);
    function atBottom() {
      if (!court.isConnected) return;
      if (context.paused()) { timer = setTimeout(atBottom, 200); return; }
      ready = true;
      checkCatch();
    }
    timer = setTimeout(atBottom, ready ? 15 : 1000);
    context.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  }

  function updateClock(context, advance) {
    let previous = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = Math.min(200, now - previous);
      previous = now;
      if (!context.paused()) advance(delta);
    }, 50);
    const stop = () => clearInterval(timer);
    context.signal.addEventListener('abort', stop, { once: true });
    return stop;
  }

  function rhythm(game) {
    const { round, current, context } = game;
    const windowMs = 2200, total = round.pattern.length;
    const layer = stage(game, `<div class="robot-rhythm">
      <p class="robot-rhythm-score" data-rhythm-score></p><div class="robot-rhythm-cue" data-rhythm-cue></div>
      <progress data-rhythm-bar max="${windowMs}" value="${windowMs}" aria-label="Tiempo de la nota"></progress>
      ${soundButtons(round.pads, true)}
      <button type="button" class="robot-main" data-rhythm-start ${current.done ? 'hidden' : ''}>${E.escape(round.startLabel || 'Empezar Martinillo')}</button>
      </div>${feedback}`, 'music');
    const score = layer.querySelector('[data-rhythm-score]'), cue = layer.querySelector('[data-rhythm-cue]');
    const bar = layer.querySelector('[data-rhythm-bar]'), start = layer.querySelector('[data-rhythm-start]');
    const buttons = [...layer.querySelectorAll('[data-sound]')];
    let index = current.done ? total : 0, correct = current.hits || 0, elapsed = 0, active = false;
    let stop = () => {}, stopSound = () => {};
    function update() {
      score.textContent = `Aciertos: ${correct} · Fallos: ${index - correct} · ${index} de ${total} notas`;
      const pad = round.pads.find(item => item[0] === round.pattern[index]);
      cue.innerHTML = !active ? 'Martinillo' : `${keyFace(pad[0])} <strong>${pad[1]}</strong>`;
      bar.value = windowMs - elapsed;
    }
    function advance(hit) {
      if (hit) correct++;
      index++; elapsed = 0;
      if (index < total) { update(); return; }
      stop(); active = false; buttons.forEach(button => { button.disabled = true; });
      update();
      const percentage = Math.floor(correct / total * 100);
      if (percentage >= 70) { current.hits = correct; game.completeRound(`Tocaste el ${percentage} % de las notas.`); return; }
      start.hidden = false; start.textContent = 'Volver a tocar';
      message(layer, `Tocaste el ${percentage} %. Prueba de nuevo para llegar al 70 %.`);
    }
    function play(key) {
      if (!active || context.paused()) return;
      const pad = round.pads.findIndex(item => item[0] === key);
      stopSound(); stopSound = sound(round.pads[pad][3]);
      lightSoundButton(buttons, pad);
      advance(key === round.pattern[index]);
    }
    start.onclick = () => {
      active = true; index = 0; correct = 0; elapsed = 0;
      start.hidden = true; buttons.forEach(button => { button.disabled = false; });
      message(layer, 'Toca la nota grande antes de que la barra se vacíe.');
      update();
      stop = updateClock(context, delta => {
        if (!layer.isConnected) { stop(); return; }
        elapsed += delta;
        if (elapsed >= windowMs) advance(false);
        else bar.value = windowMs - elapsed;
      });
    };
    buttons.forEach((button, at) => { button.onclick = () => play(round.pads[at][0]); });
    listen(game, key => round.pads.some(item => item[0] === key), play);
    context.signal.addEventListener('abort', () => stopSound(), { once: true });
    update();
  }

  function meteors(game) {
    const { round, current, context } = game;
    current.turn ??= 0;
    current.lives ??= 3;
    const layer = stage(game, `<div class="robot-meteor-round"><p class="robot-score" data-meteor-score></p>
      <div class="robot-meteor-sky"><div class="robot-meteor-rock" aria-hidden="true"></div>
      <div class="robot-meteor-craft">${E.art('lander')}</div><strong data-meteor-prompt></strong></div>
      <progress data-meteor-time max="5000" value="5000" aria-label="Tiempo para responder"></progress>
      <div class="robot-controls">${Object.keys(directions).slice(0, 4).map(key =>
        `<button type="button" data-meteor-key="${key}" aria-label="${directions[key][1]}" disabled>${keyFace(key)}</button>`).join('')}</div>
      <button type="button" class="robot-main" data-meteor-start ${current.done ? 'hidden' : ''}>Comenzar</button></div>${feedback}`);
    const sky = layer.querySelector('.robot-meteor-sky'), score = layer.querySelector('[data-meteor-score]');
    const cue = layer.querySelector('[data-meteor-prompt]'), bar = layer.querySelector('[data-meteor-time]');
    const start = layer.querySelector('[data-meteor-start]'), keys = [...layer.querySelectorAll('[data-meteor-key]')];
    let active = false, elapsed = 0, stop = () => {};
    function update() {
      score.textContent = `Nivel ${Math.min(current.turn + 1, round.turns.length)} de ${round.turns.length} · ${current.lives} vidas`;
      cue.innerHTML = current.done ? '¡Nave a salvo!' : active ? keyFace(round.turns[current.turn]) : 'Mira la flecha';
      for (const button of keys) button.disabled = !active;
      bar.value = 5000 - elapsed;
      sky.style.setProperty('--meteor-progress', elapsed / 5000);
    }
    function end() { active = false; stop(); start.hidden = true; }
    function miss(line) {
      if (--current.lives <= 0) {
        end();
        start.hidden = false;
        start.textContent = 'Volver a intentar';
      }
      elapsed = 0;
      update();
      message(layer, line);
    }
    function dodge(key) {
      if (!active || context.paused()) return;
      if (key !== round.turns[current.turn]) { miss('Busca la misma flecha que aparece sobre la nave.'); return; }
      if (++current.turn === round.turns.length) { end(); game.completeRound('Esquivaste los diez meteoros.'); return; }
      elapsed = 0;
      update();
      sky.classList.remove('is-dodging');
      void sky.offsetWidth;
      sky.classList.add('is-dodging');
      message(layer, '¡Esquivaste el meteoro! Mira la flecha nueva.');
    }
    start.onclick = () => {
      if (!current.lives) { current.lives = 3; current.turn = 0; }
      active = true; start.hidden = true; elapsed = 0;
      update();
      stop = updateClock(context, delta => {
        if (!layer.isConnected) { end(); return; }
        elapsed += delta;
        if (elapsed >= 5000) { miss('Llegó un meteoro. Intenta otra vez con la flecha indicada.'); return; }
        bar.value = 5000 - elapsed;
        sky.style.setProperty('--meteor-progress', elapsed / 5000);
      });
    };
    for (const key of keys) key.onclick = () => dodge(key.dataset.meteorKey);
    listen(game, key => key.startsWith('Arrow'), dodge);
    update();
  }

  function fly(game) {
    const { round, current, context } = game;
    const layer = stage(game, `<div class="robot-flight-zone" data-gap="${round.openings[0]}">
      <output class="robot-score" data-flight-score></output>
      <div class="robot-flight-sky"><span class="robot-flight-hole">Pasa por aquí</span><div class="robot-flight-craft">${E.art('lander')}</div></div>
      <button type="button" class="robot-main" data-flight-start ${current.done ? 'hidden' : ''}>Comenzar vuelo</button>
      <button type="button" class="robot-main" data-robot-space disabled>${keyFace(' ')} Mantén y suelta</button></div>${feedback}`);
    const sky = layer.querySelector('.robot-flight-sky');
    const control = layer.querySelector('[data-robot-space]');
    const zone = layer.querySelector('.robot-flight-zone'), score = layer.querySelector('[data-flight-score]');
    const start = layer.querySelector('[data-flight-start]');
    let active = false, high = false, lives = 3, previousGate = 0, time = current.done ? 30000 : 0;
    let stop = () => {};
    function update() {
      zone.dataset.gap = round.openings[Math.min(previousGate, round.openings.length - 1)];
      score.textContent = `${Math.max(0, 30 - Math.floor(time / 1000))} segundos · ${lives} vidas`;
      sky.style.setProperty('--rock-distance', (time % 5000) / 5000);
      sky.classList.toggle('is-high', high);
      control.setAttribute('aria-pressed', pressed(high));
    }
    function end() {
      stop(); active = false; control.disabled = true; high = false; update();
    }
    function steer(up) {
      if (!active || context.paused()) return;
      high = up;
      update();
    }
    start.onclick = () => {
      active = true; time = 0; lives = 3; high = false; previousGate = 0;
      start.hidden = true; control.disabled = false; control.focus({ preventScroll: true });
      update();
      stop = updateClock(context, delta => {
        if (!layer.isConnected) { end(); return; }
        time += delta;
        const gate = Math.floor(time / 5000);
        if (gate > previousGate) {
          const avoided = (high ? 'up' : 'down') === round.openings[previousGate];
          previousGate = gate;
          if (!avoided) lives--;
          message(layer, avoided ? '¡Pasaste por el hueco! Mira la siguiente roca.' : 'Rozaste una roca. Busca el siguiente hueco.');
          if (lives === 0) {
            end(); start.hidden = false; start.textContent = 'Reintentar el vuelo'; return;
          }
        }
        if (time >= 30000) { end(); game.completeRound('¡El cohete voló treinta segundos!'); return; }
        update();
      });
    };
    control.onpointerdown = event => { control.setPointerCapture(event.pointerId); steer(true); };
    control.onpointerup = control.onpointercancel = () => steer(false);
    control.onclick = event => { if (!event.detail) steer(!high); };
    listen(game, key => key === ' ', () => steer(true), () => steer(false));
    update();
  }

  window.RoboticsGameControls = { stage, listen, message, feedback, keyFace, everydayArt, sound, lightSoundButton, updateClock };
  Object.assign(window.SecondGradeExtensions ||= {}, {
    'robot-assemble': assemble, 'robot-circuit': circuit, 'robot-maze': maze,
    'robot-sounds': sounds, 'robot-rhythm': rhythm, 'robot-hoop': timedGame, 'robot-jump': timedGame,
    'robot-catch': catchFruit, 'robot-flight': fly, 'robot-meteors': meteors,
    'robot-device-pick': devicePick, 'robot-button-cards': buttonCards,
  });
})();
