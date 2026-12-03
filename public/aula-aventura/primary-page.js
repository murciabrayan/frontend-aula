'use strict';
(() => {
  const root = document.getElementById('adventure');
  const query = new URLSearchParams(location.search);
  const units = [...Object.values(window.PrimaryUnits), ...Object.values(window.Annual.units)];
  const unit = units.find(item => item.meta.slug === query.get('clase'));
  if (!unit) {
    document.getElementById('loading-title').textContent = 'Esta clase está en preparación';
    document.getElementById('load-status').textContent = 'Consulta las clases disponibles en el catálogo.';
    document.getElementById('unavailable-primary').hidden = false;
    return;
  }

  const { meta } = unit;
  const subject = { informatica: 'Informática', robotica: 'Robótica', biologia: 'Biología' }[meta.subject];
  const prefix = meta.subject === 'informatica' ? '' : meta.subject + '/';
  const grade = meta.grade || 'Primero';
  const gradeId = meta.gradeId || '1';
  root.dataset.grade = gradeId;
  root.dataset.subject = meta.subject;
  root.dataset.classSlug = meta.slug;
  root.setAttribute('aria-label', subject + ' de ' + grade.toLocaleLowerCase('es'));
  window.ComputerClass = { ...unit, pictures: window.ComputerClass.pictures };
  for (const [name, value] of Object.entries({
    number: meta.number, ordinal: meta.ordinal.toUpperCase(), title: meta.title,
    intro: unit.intro, loading: unit.loading, closing: unit.closing, summary: unit.summary,
  })) document.querySelectorAll('[data-class-' + name + ']').forEach(node => { node.textContent = value; });
  document.querySelectorAll('[data-primary-subject]').forEach(node => { node.textContent = subject; });
  document.querySelectorAll('[data-primary-grade]').forEach(node => { node.textContent = grade.toLocaleUpperCase('es'); });
  document.querySelectorAll('[data-class-back]').forEach(node => { node.href = prefix + 'grado/' + gradeId + '/clase/' + meta.slug; });
  document.querySelectorAll('[data-class-create]').forEach(node => { node.href = 'docente?crear=' + encodeURIComponent(meta.slug); });
  document.querySelector('[data-primary-materials]').textContent = unit.materials;
  document.querySelector('[data-primary-download]').href = 'materiales-sin-conexion/' + grade.toLocaleLowerCase('es') + '-' + meta.number + '-' + meta.slug + '.pdf';
  const list = document.getElementById('dynamic-guide-list');
  for (const note of unit.guide) {
    const item = document.createElement('li');
    item.textContent = note;
    list.append(item);
  }
  if (meta.cover) {
    const img = document.createElement('img');
    img.className = 'primary-intro-image';
    img.alt = '';
    img.src = meta.cover;
    const art = document.querySelector('[data-primary-illustrations]');
    art.classList.remove('second-grade-intro-art');
    art.classList.add('has-cover');
    art.replaceChildren(img);
  } else document.querySelectorAll('[data-g2-intro-art]').forEach((node, i) => {
    node.innerHTML = window.SecondGrade.art(meta.art[i]);
  });
})();
