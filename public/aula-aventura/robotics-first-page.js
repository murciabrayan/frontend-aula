'use strict';
(() => {
  const root = document.getElementById('adventure');
  const lessons = window.RoboticsFirstClasses;
  const slug = new URLSearchParams(location.search).get('clase');
  const lesson = Object.hasOwn(lessons, slug) ? lessons[slug] : Object.values(lessons)[0];
  const { meta } = lesson;
  root.dataset.grade = '1';
  lesson.pictures = window.ComputerClass.pictures;
  window.ComputerClass = lesson;
  root.dataset.classSlug = meta.slug;
  for (const [name, value] of Object.entries({
    number: meta.number, ordinal: meta.ordinal.toUpperCase(), title: meta.title,
    intro: lesson.intro, loading: lesson.loading, closing: lesson.closing, summary: lesson.summary,
  })) document.querySelectorAll('[data-class-' + name + ']').forEach(node => { node.textContent = value; });
  document.querySelectorAll('[data-class-back]').forEach(node => { node.href = 'robotica/grado/1/clase/' + meta.slug; });
  document.querySelectorAll('[data-class-create]').forEach(node => { node.href = 'docente?crear=' + encodeURIComponent(meta.slug); });
  document.querySelectorAll('[data-g2-intro-art]').forEach((node, index) => { node.innerHTML = window.SecondGrade.art(meta.art[index]); });
  document.querySelector('[data-robot-materials]').textContent = lesson.materials;
  document.querySelector('[data-robot-download]').href = `materiales-sin-conexion/primero-${meta.number}-${meta.slug}.pdf`;
  const guide = document.getElementById('dynamic-guide-list');
  for (const item of lesson.guide) {
    const entry = document.createElement('li');
    entry.textContent = item;
    guide.append(entry);
  }
})();
