'use strict';
(() => {
  const classSpecs = [
    ['entorno-trabajo', 'C01', 'entorno'],
    ['componentes-programas', 'C02', 'componentes'],
    ['eventos', 'C03', 'eventos'],
    ['bucles-dibujan', 'C04', 'bucles'],
    ['bucles-anidados', 'C05', 'anidados'],
    ['condicionales', 'C06', 'condicionales'],
    ['historias-bloques', 'C07', 'historias'],
    ['confianza-digital', 'C08', 'confianza'],
  ];
  const classes = window.SecondGradeLegacyClasses;
  const scenarios = window.SecondGradeScenarios;

  function evidence(game, state) {
    const result = { completed: !!state.complete, solved: state.solved || 0 };
    const flag = scenarios.games[game]?.flag;
    if (flag) result[flag] = !!state[flag];
    return result;
  }

  for (const [parentLesson, code, finalKey] of classSpecs) {
    const lesson = classes[parentLesson];
    const finalStations = scenarios.finals[finalKey];
    const finalVersion = `INF-2-${code}-final-v1`;
    window.ClassFinalActivities[finalVersion] = {
      lesson: parentLesson,
      game: `g2-final-${finalKey}`,
      requiresSecondGrade: true,
      stations: finalStations.map((_, index) => `${parentLesson}-${index + 1}`),
      preview: {
        title: lesson.meta.title,
        challenges: finalStations.map(([title]) => title),
      },
      evidence(index, state) {
        return evidence(finalStations[index][1], state);
      },
    };

    for (const section of lesson.parts.slice(0, 3)) {
      const challenges = section.steps.filter(step => step.game);
      const games = challenges.map(step => step.game);
      const version = `INF-2-${code}-${section.id}-v1`;
      window.ClassFinalActivities[version] = {
        lesson: `${parentLesson}-${section.id}`,
        parentLesson,
        part: section.id,
        game: 'part-workshop',
        games,
        requiresSecondGrade: true,
        stations: games.map((_, index) => `${section.id}-${index + 1}`),
        preview: {
          title: `Actividad: ${section.title}`,
          challenges: challenges.map(step => step.title),
        },
        evidence(index, state) {
          return evidence(games[index], state);
        },
      };
    }
  }

  const contract = { activities: {}, rules: {} };
  const newGames = new Set(['g2r-word-search', 'g2r-jr-studio', 'g2r-kit-puzzle']);
  const addedPractices = new Set(['g2r-farm-while', 'g2r-jr-collision-lab']);
  for (const lesson of Object.values(window.SecondGradeClasses)) {
    const { slug, number, title } = lesson.meta;
    const register = (section, challenges, revision, latest) => {
      const id = section ? `${slug}-${section.id}` : slug;
      const version = `INF-2-C${number}-${section?.id || 'final'}-v${revision}`;
      const activityTitle = section ? `Actividad: ${section.title}` : `Misión final: ${title}`;
      const games = challenges.map(step => step.game);
      const stations = challenges.map((step, index) => ({ id: `${section?.id || slug}-${index + 1}`, title: step.title }));
      window.ClassFinalActivities[version] = {
        lesson: id, games, requiresSecondGrade: true,
        requiresDesktop: games.some(game => game.startsWith('desktop-')),
        ...(section && { parentLesson: slug, part: section.id }),
        stations: stations.map(station => station.id),
        preview: { title: activityTitle, challenges: stations.map(station => station.title) },
        evidence: (index, state) => scenarios.practiceEvidence(games[index], state),
      };
      if (latest) contract.activities[id] = {
        lesson: id, version, title, grade: 'Segundo', activity_title: activityTitle, stations,
        ...(section && { scope: 'part', parent_lesson: slug, part: section.id, part_title: section.title }),
      };
      contract.rules[version] = Object.fromEntries(stations.map((station, index) =>
        [station.id, scenarios.requiredEvidence(games[index])]));
    };
    const challengesFor = part => part.steps.filter(step => step.game);
    const prior = part => challengesFor(part).filter(step => !addedPractices.has(step.game));
    const legacyChallenges = part => prior(part).filter(step => !newGames.has(step.game));
    const publish = (section, versions) => {
      const [legacy, previous, current] = versions;
      const same = (a, b) => a.length === b.length && a.every((step, index) => step === b[index]);
      const hasThird = !same(legacy, previous);
      const hasFourth = !same(previous, current);
      register(section, legacy, 2, !hasThird && !hasFourth);
      if (hasThird) register(section, previous, 3, !hasFourth);
      if (hasFourth) register(section, current, 4, true);
    };
    for (const section of lesson.parts) {
      publish(section, [legacyChallenges(section), prior(section), challengesFor(section)]);
    }
    publish(null, [legacyChallenges, prior, challengesFor].map(get => lesson.parts.map(part => get(part).at(-1))));
  }
  window.SecondGradeActivityContract = contract;
})();
