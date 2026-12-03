'use strict';
(() => {
  const E = window.SecondGrade;
  function render(step, root, context) {
    const state = context.store, props = step.demoProps || {}, kind = step.demo;
    if (kind === 'second-grade-concept') {
      state.selected ??= 0;
      const cards = props.cards || [];
      const card = cards[state.selected] || cards[0];
      root.innerHTML = `<div class="g2-demo"><span class="g2-demo-tag">TOCA PARA COMPARAR</span><div class="g2-demo-cards">${cards.map((item, index) => `<button type="button" data-card="${index}" aria-pressed="${state.selected === index}">${E.art(item[3] || props.art || 'robot')}<strong>${E.escape(item[1])}</strong></button>`).join('')}</div><p class="g2-demo-result"><strong>${card ? E.escape(card[1]) : ''}</strong>${card ? E.escape(card[2]) : ''}</p></div>`;
      root.querySelectorAll('[data-card]').forEach(button => button.addEventListener('click', () => { state.selected = +button.dataset.card; context.feedback(cards[state.selected][2]); render(step, root, context); }, { signal: context.signal }));
      return;
    }
    if (kind === 'second-grade-flow') {
      state.position ??= 0;
      const flow = props.flow || [];
      root.innerHTML = `<div class="g2-demo g2-flow-demo"><span class="g2-demo-tag">SIGUE EL RECORRIDO</span><div class="g2-flow-visual">${E.art(props.art || 'robot')}<span class="g2-flow-pulse" style="--position:${state.position}"></span></div><div class="g2-flow-steps">${flow.map((label, index) => `<button type="button" data-flow="${index}" class="${index < state.position ? 'is-done' : index === state.position ? 'is-current' : ''}"><strong>${index + 1}</strong>${E.escape(label)}</button>`).join('')}</div><button type="button" class="demo-button" data-next>${state.position === flow.length ? 'Reiniciar recorrido' : 'Mostrar siguiente paso'}</button></div>`;
      root.querySelector('[data-next]').addEventListener('click', () => { state.position = state.position === flow.length ? 0 : state.position + 1; context.feedback(state.position ? `Paso ${state.position}: ${flow[state.position - 1]}` : 'El recorrido vuelve al estado inicial.'); render(step, root, context); }, { signal: context.signal });
      return;
    }
    if (kind === 'second-grade-program') {
      state.position ??= 0;
      const blocks = props.blocks || [];
      root.innerHTML = `<div class="g2-demo g2-program-demo"><span class="g2-demo-tag">EJECUCIÓN PASO A PASO</span><div class="g2-program-character">${E.art(props.art || 'robot')}</div>${E.sequence(blocks.map(item => item[0]), { labels: Object.fromEntries(blocks), selected: state.position < blocks.length ? state.position : -1, kinds: props.kinds || {} })}<p class="g2-demo-result">${state.position < blocks.length ? `Ahora se ejecuta: ${E.escape(blocks[state.position][1])}` : 'El programa terminó y podemos comparar el resultado.'}</p><button type="button" class="demo-button" data-run>${state.position >= blocks.length ? 'Ejecutar otra vez' : 'Ejecutar siguiente bloque'}</button></div>`;
      root.querySelector('[data-run]').addEventListener('click', () => { state.position = state.position >= blocks.length ? 0 : state.position + 1; context.feedback(state.position >= blocks.length ? 'La ejecución terminó. ¿Cumplió la meta?' : `Se ejecutó ${blocks[Math.max(0, state.position - 1)][1]}.`); render(step, root, context); }, { signal: context.signal });
      return;
    }
    if (kind === 'second-grade-story') {
      state.choice ??= '';
      const choices = props.choices || [];
      root.innerHTML = `<div class="g2-demo g2-story-demo">${E.trustScene(props.scene || 0)}<div><span class="g2-demo-tag">HISTORIA FICTICIA</span><div class="g2-story-actions">${choices.map(([id, label, detail]) => `<button type="button" data-story="${id}" aria-pressed="${state.choice === id}">${E.escape(label)}</button>`).join('')}</div><p class="g2-demo-result">${state.choice ? E.escape(choices.find(item => item[0] === state.choice)?.[2] || '') : 'Elige una actuación y conversa sobre sus consecuencias.'}</p></div></div>`;
      root.querySelectorAll('[data-story]').forEach(button => button.addEventListener('click', () => { state.choice = button.dataset.story; const selected = choices.find(item => item[0] === state.choice); context.feedback(selected?.[2] || 'Compara esta decisión con el plan de cuidado.'); render(step, root, context); }, { signal: context.signal }));
      return;
    }
    throw Error(`Demostración de segundo desconocida: ${kind}`);
  }
  window.SecondGradeLessons = { render };
})();
