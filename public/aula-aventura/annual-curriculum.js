'use strict';
(() => {
  const grades = ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'];
  const ordinals = ['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima', 'Octava', 'Novena', 'Décima', 'Undécima', 'Duodécima'];
  const photos = Object.fromEntries([
    'lungs', 'heart', 'stomach', 'kidneys', 'seedling', 'frog', 'butterfly', 'wetland', 'gears', 'lever', 'circuit', 'rover',
    'seed', 'soil', 'watering', 'plant-clock', 'leaf', 'tree', 'cloud', 'spotlight',
  ].map(name => [name, 'assets/annual-' + name + '.webp']));
  const artSource = id => id === 'person' ? 'assets/biologia-cuerpo-primero-v1.webp' : photos[id?.replace(/^annual-/, '')] || '';
  const units = {};
  const anatomyViews = {
    front: { label: 'De frente', art: 'anatomia-frente', left: 'Su derecha', right: 'Su izquierda' },
    back: { label: 'De espalda', art: 'anatomia-espalda', left: 'Su izquierda', right: 'Su derecha' },
  };
  const anatomicalOrgans = {
    lungs: {
      name: 'Pulmones', view: 'front', art: 'annual-lungs',
      image: [50.5, 40, 63, 39],
      zones: [[30, 39, 23, 20, 'Costado derecho del pecho'], [70, 36, 23, 20, 'Costado izquierdo del pecho']],
      clue: 'Busca el espacio a ambos lados del pecho.',
      fact: 'Los pulmones están dentro del pecho, uno a cada lado. Allí se intercambian gases con la sangre.',
    },
    heart: {
      name: 'Corazón', view: 'front', art: 'annual-heart',
      image: [56.5, 46, 23, 23],
      zones: [[55.5, 48, 23, 19, 'Centro del pecho, hacia su izquierda']],
      clue: 'Busca entre los pulmones, un poco hacia la izquierda de la persona.',
      fact: 'El corazón está entre los pulmones y se inclina un poco hacia el lado izquierdo de la persona.',
    },
    stomach: {
      name: 'Estómago', view: 'front', art: 'annual-stomach',
      image: [64.5, 64.5, 27, 22],
      zones: [[66, 65, 24, 16, 'Parte superior izquierda del abdomen']],
      clue: 'Mira en la parte alta del abdomen, debajo del pecho y hacia su izquierda.',
      fact: 'El estómago ocupa la parte alta del abdomen, principalmente en el lado izquierdo de la persona.',
    },
    kidneys: {
      name: 'Riñones', view: 'back', art: 'annual-kidneys',
      image: [49, 64, 37, 23],
      zones: [[36, 63, 23, 18, 'Lado izquierdo de la columna, debajo de las costillas'],
        [63, 65, 23, 18, 'Lado derecho de la columna, debajo de las costillas']],
      clue: 'Cambia a la vista de espalda. Busca a ambos lados de la columna, debajo de las costillas.',
      fact: 'Hay un riñón a cada lado de la columna, hacia el fondo del abdomen y justo debajo de las costillas.',
    },
  };
  const anatomy = (title, instruction, ...ids) => {
    const organs = ids.map(id => ({ id, ...anatomicalOrgans[id] }));
    if (organs.some(organ => !organ.view)) throw Error('Falta un órgano de ' + title);
    const views = Object.fromEntries(Object.entries(anatomyViews).filter(([key]) => organs.some(organ => organ.view === key)));
    return { type: 'annual-anatomy', title, instruction, organs, views };
  };

  const lesson = (id, name, short, icon, body, offline, challenge, check, ...rounds) => ({
    id, name, title: name, short, description: body[0], art: [icon],
    offlineActivity: { steps: offline, challenge, check, art: icon },
    rounds,
    steps: [
      { id: id + '-idea', title: name, body, prompt: rounds[0].type === 'annual-anatomy' ? 'Señala un órgano y explica dónde está.' : 'Da un ejemplo o explícaselo a tu compañero.',
        demo: rounds[0].type === 'annual-anatomy' ? 'annual-anatomy-study' : 'second-grade-concept',
        demoProps: rounds[0].type === 'annual-anatomy' ? rounds[0] : { cards: [[0, 'Idea principal', body[0], icon], [1, 'Un detalle importante', body[1], icon]] } },
      { id: id + '-salon', title: 'Pruébenlo en el salón', body: offline, prompt: challenge,
        demo: 'second-grade-flow', demoProps: { art: icon, flow: offline } },
      { id: id + '-reto', title: rounds[0].title || 'Aplica lo aprendido', game: 'annual-' + id, instruction: rounds[0].instruction },
    ],
  });
  function add(subject, grade, number, slug, title, intro, materials, parts, cover) {
    const stem = { informatica: 'inf', robotica: 'rob', biologia: 'bio' }[subject] + grade + 'c' + number;
    const seen = new Set();
    if (units[slug] || parts.length < 3 || parts.length > 4) throw Error('Unidad inválida: ' + slug);
    for (const part of parts) {
      if (seen.has(part.id) || ('annual-' + part.id).length > 30 || !part.rounds.length) throw Error('Sesión inválida: ' + part.id);
      seen.add(part.id);
      part.steps.at(-1).game = 'annual-' + stem + '-' + part.id;
    }
    units[slug] = {
      meta: { subject, grade: grades[grade - 1], gradeId: String(grade), number: String(number).padStart(2, '0'), slug, title,
        ordinal: ordinals[number - 1], stationPrefix: stem, art: parts.slice(0, 2).map(p => p.art[0]), ...(cover && { cover }) },
      intro, materials, parts,
      loading: 'Preparando las ilustraciones y los retos.',
      closing: '¡Clase completada!',
      summary: 'Cuenta cómo lo resolviste y qué puedes aplicar en otro caso.',
      assets: [...new Set([cover, ...parts.flatMap(part => [
        artSource(part.art[0]),
        ...part.rounds.flatMap(round => round.type === 'annual-anatomy'
          ? [...round.organs.map(organ => artSource(organ.art)), ...Object.values(round.views).map(view => 'assets/' + view.art + '.webp')]
          : [artSource(round.art)]),
      ])].filter(Boolean))],
      guide: parts.map(part => part.title + '. ' + part.offlineActivity.check),
    };
  }
  const sequence = (title, instruction, ...items) => ({ type: 'annual-sequence', title, instruction, items });
  const sort = (title, instruction, groups, ...items) => ({ type: 'annual-sort', title, instruction, groups, items });
  const decide = (title, instruction, answer, ...choices) => ({ type: 'annual-decision', title, instruction, choices, answer });
  const map = (title, instruction, art, ...points) => ({ type: 'annual-map', title, instruction, art, points });
  const lab = (title, instruction, art, label, values, results, goal, scale) => ({ type: 'annual-lab', title, instruction, art, label, values, results, goal, scale });
  const code = (title, instruction, mode, cases, starter, art) => ({ type: 'annual-code', title, instruction, mode, cases, starter, art });
  window.Annual = { grades, artSource, units, add, lesson, sequence, sort, decide, map, anatomy, lab, code };
})();
