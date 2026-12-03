'use strict';
(() => {
  const palette = [['#24362a', 'Negro'], ['#3467ab', 'Azul'], ['#29714b', 'Verde'], ['#b3294f', 'Rosa'],
    ['#c65322', 'Naranja'], ['#e8ac2f', 'Amarillo'], ['#7049a0', 'Morado']];
  const sizes = [[5, 'Fino'], [13, 'Mediano'], [26, 'Grueso']];

  function mount(root, { store, signal }, { filename = 'dibujo-aula', width = 900, height = 460, transparent = false, baseImage } = {}) {
    store.strokes ??= [];
    store.used ??= store.strokes.length;
    store.color ??= palette[0][0];
    store.size ??= sizes[1][0];
    store.tool ??= 'pen';
    root.innerHTML = `<section class="aula-drawing" aria-label="Pizarra de dibujo">
      <div class="aula-drawing-tools">
        <div class="aula-drawing-group" role="group" aria-label="Herramienta">
          <button type="button" data-tool="pen">Pincel</button><button type="button" data-tool="eraser">Borrador</button>
        </div>
        <div class="aula-drawing-swatches" role="group" aria-label="Colores">${palette.map(([color, label]) =>
          `<button type="button" data-color="${color}" style="--swatch:${color}" aria-label="${label}" title="${label}"></button>`).join('')}</div>
        <label class="aula-drawing-size">Grosor <select aria-label="Grosor del trazo">${sizes.map(([size,label]) =>
          `<option value="${size}">${label}</option>`).join('')}</select></label>
      </div>
      <canvas class="aula-drawing-paper" width="${width}" height="${height}" aria-label="Hoja de dibujo. Traza con el mouse o con el dedo." tabindex="0"></canvas>
      <div class="aula-drawing-actions">
        <button type="button" data-undo>Deshacer</button><button type="button" data-redo>Rehacer</button>
        <button type="button" class="aula-drawing-save" data-download>Descargar dibujo</button>
      </div>
      <p class="aula-drawing-status" role="status"></p>
    </section>`;
    const page = root.querySelector('canvas'), ctx = page.getContext('2d');
    const select = root.querySelector('select');
    const undo = root.querySelector('[data-undo]'), redo = root.querySelector('[data-redo]');
    const save = root.querySelector('[data-download]'), status = root.querySelector('[role=status]');
    let active = null;
    const on = (node, name, fn) => node.addEventListener(name, fn, { signal });
    const point = event => {
      const rect = page.getBoundingClientRect();
      return [
        Math.round((event.clientX - rect.left) * page.width / rect.width),
        Math.round((event.clientY - rect.top) * page.height / rect.height),
      ];
    };
    function dot([x, y], stroke) {
      ctx.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over';
      ctx.fillStyle = stroke.color;
      ctx.beginPath(); ctx.arc(x, y, stroke.size / 2, 0, Math.PI * 2); ctx.fill();
    }
    function line(from, to, stroke) {
      ctx.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over';
      ctx.strokeStyle = stroke.color; ctx.lineWidth = stroke.size; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(...from); ctx.lineTo(...to); ctx.stroke();
    }
    function repaint() {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, page.width, page.height);
      if (!transparent) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, page.width, page.height);
      }
      if (baseImage?.naturalWidth) ctx.drawImage(baseImage, 0, 0, page.width, page.height);
      for (const stroke of store.strokes.slice(0, store.used)) {
        dot(stroke.points[0], stroke);
        for (let i = 1; i < stroke.points.length; i++) line(stroke.points[i - 1], stroke.points[i], stroke);
      }
    }
    function updateControls() {
      for (const button of root.querySelectorAll('[data-tool]')) button.setAttribute('aria-pressed', button.dataset.tool === store.tool);
      for (const button of root.querySelectorAll('[data-color]')) button.setAttribute('aria-pressed', button.dataset.color === store.color && store.tool === 'pen');
      select.value = String(store.size);
      undo.disabled = !store.used;
      redo.disabled = store.used === store.strokes.length;
      save.disabled = !store.used;
    }
    function changeHistory(delta) {
      const next = store.used + delta;
      if (active || next < 0 || next > store.strokes.length) return;
      store.used = next;
      repaint(); updateControls();
    }
    on(page, 'pointerdown', event => {
      if (active || event.button !== 0) return;
      page.setPointerCapture(event.pointerId);
      const erasing = store.tool === 'eraser';
      const stroke = { color: erasing ? '#fff' : store.color, size: store.size, points: [point(event)], ...(erasing && transparent && { erase: true }) };
      store.strokes.splice(store.used, store.strokes.length - store.used, stroke);
      store.used++;
      active = { id: event.pointerId, stroke };
      dot(stroke.points[0], stroke);
      updateControls();
    });
    function extend(event) {
      if (active?.id !== event.pointerId) return;
      const at = point(event), points = active.stroke.points;
      const previous = points.at(-1);
      if (previous[0] === at[0] && previous[1] === at[1]) return;
      line(previous, at, active.stroke);
      points.push(at);
    }
    function release(event) { if (active?.id === event.pointerId) active = null; }
    on(page, 'pointermove', extend);
    on(page, 'pointerup', event => { extend(event); release(event); });
    for (const name of ['pointercancel', 'lostpointercapture']) on(page, name, release);
    for (const button of root.querySelectorAll('[data-tool]')) on(button, 'click', () => { store.tool = button.dataset.tool; updateControls(); });
    for (const button of root.querySelectorAll('[data-color]')) on(button, 'click', () => {
      store.color = button.dataset.color; store.tool = 'pen'; updateControls();
    });
    on(select, 'change', () => { store.size = Number(select.value); });
    on(undo, 'click', () => changeHistory(-1));
    on(redo, 'click', () => changeHistory(1));
    on(root, 'keydown', event => {
      if ((!event.ctrlKey && !event.metaKey) || !['z', 'y'].includes(event.key.toLowerCase())) return;
      event.preventDefault();
      changeHistory(event.shiftKey || event.key.toLowerCase() === 'y' ? 1 : -1);
    });
    on(save, 'click', () => page.toBlob(blob => {
      if (signal.aborted) return;
      if (!blob) { status.textContent = 'No se pudo preparar el archivo. Vuelve a intentar.'; return; }
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url; link.download = filename + '.png'; link.click();
      status.textContent = 'Dibujo descargado como imagen PNG.';
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png'));
    repaint(); updateControls();
    return { canvas: page };
  }
  window.AulaDrawingBoard = { mount };
})();
