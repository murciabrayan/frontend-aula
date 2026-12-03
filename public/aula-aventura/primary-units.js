'use strict';
(() => {
  const bodyImage = 'assets/biologia-cuerpo-primero-v1.webp';
  const lesson = (id, title, short, art, description, detail, cards, task, offline, gameTitle, instruction) => ({
    id, name: title, title, short, art, description, offlineActivity: offline,
    steps: [
      { id: id + '-explica', title, body: [description, detail], prompt: task,
        demo: 'second-grade-concept', demoProps: { cards: cards.map(([name, text, icon], i) => [i, name, text, icon]) } },
      { id: id + '-salon', title: 'Pruébenlo en el salón', body: offline.steps, prompt: offline.check,
        demo: 'second-grade-flow', demoProps: { art: art[0], flow: offline.steps } },
      { id: id + '-reto', title: gameTitle, game: 'primero-ampliacion-' + id, instruction },
    ],
  });
  const paper = (challenge, check, ...steps) => ({ challenge, check, steps });
  const unit = (subject, slug, number, title, art, intro, materials, parts, sceneAssets = []) => ({
    meta: { title, slug, subject, number, art, ordinal: { '11': 'Undécima', '03': 'Tercera', '01': 'Primera' }[number] },
    intro, materials, parts,
    loading: 'Preparando las ilustraciones y las actividades.',
    closing: '¡Clase completada!',
    summary: 'Cuenta qué hiciste y muestra cómo comprobaste el resultado.',
    assets: ['assets/second-grade-programming-v1.png', 'assets/second-grade-hardware-v1.png', ...sceneAssets],
    guide: parts.map(part => part.title + '. ' + part.offlineActivity.check),
  });

  const ruedas = unit('robotica', 'robotica-ruedas-y-ejes', '03', 'Ruedas y ejes', ['cardbot', 'button'],
    'Construye un carrito y comprueba qué necesita para rodar sin que sus ruedas rocen.', 'Cartón, cuatro tapas grandes con orificios preparados por el docente, dos pajillas, dos varillas de punta roma, cinta y una rampa de cartón.',
    [
      lesson('piezas-carrito', 'Armamos un carrito', 'Construir', ['cardbot', 'button'],
        'El chasis es la base del carrito. Dos ejes van por debajo de la base, de lado a lado, y sostienen las ruedas.',
        'Las ruedas necesitan girar. Dos pajillas sujetas al chasis pueden servir de guías para que cada eje se mueva.',
        [['Chasis', 'Sostiene el carrito.', 'cardbot'], ['Ejes', 'Mantienen las ruedas alineadas.', 'button'], ['Ruedas', 'Al girar, permiten avanzar.', 'button']],
        'Señala las ruedas y los ejes de un carrito o de la ilustración.',
        paper('Marca en el dibujo dónde va cada eje y dibuja dos ruedas por eje.',
          'El estudiante señala el chasis, los dos ejes y las cuatro ruedas, y comprueba que pueden girar.',
          'Dibujen la base en cartón. Marquen dos líneas de lado a lado, una cerca de cada extremo.',
          'Fijen dos pajillas debajo de la base, en las líneas marcadas. Pasen una varilla roma por cada pajilla. El docente prepara los orificios de las tapas.',
          'Pongan una tapa en cada extremo. Gírenlas con la mano y revisen si una roza la base.'),
        'Montamos el carrito', 'Coloca el chasis, los ejes y las cuatro ruedas. Luego prueba el montaje.'),
      lesson('prueba-carrito', 'Probamos cómo rueda', 'Probar', ['button', 'flag'],
        'Una rueda que roza la base puede frenar el carrito. Dejar un pequeño espacio permite que gire.',
        'Para saber si tu cambio ayudó, suelta el carrito desde la misma línea. Cambia una sola cosa y compara lo que pasó.',
        [['Salida', 'Usa la misma línea cada vez.', 'flag'], ['Ajuste', 'Deja un pequeño espacio.', 'button'], ['Resultado', 'Compara hasta dónde llegó.', 'compass']],
        'Predice qué pasará si una rueda toca el chasis.',
        paper('Haz dos marcas en el suelo para comparar la distancia de dos pruebas.',
          'El estudiante mantiene la salida y ajusta una cosa antes de comparar.',
          'Usen una rampa baja y marquen la salida con cinta. Suelten el carrito sin empujarlo.',
          'Prueben primero con una rueda rozando el chasis y luego dejando un pequeño espacio.',
          'Marquen dónde se detuvo en cada prueba. Expliquen con cuál ajuste rodó más lejos y por qué.'),
        'La prueba de las ruedas', 'Prueba primero una rueda pegada y luego una con espacio. Compara ambos recorridos.'),
    ]);

  const cuerpo = unit('biologia', 'biologia-mi-cuerpo-y-mis-sentidos', '01', 'Mi cuerpo y mis sentidos', ['capybara', 'magnifier'],
    'Explora las partes del cuerpo y elige cómo descubrir lo que ves, oyes, tocas, hueles o saboreas.',
    'Silueta de la guía, lápices, papel, una tela y un objeto cotidiano apto para observar. El docente prepara las pistas.',
    [
      lesson('mapa-cuerpo', 'Mi cuerpo por fuera', 'El cuerpo', ['capybara', 'magnifier'],
        'La cabeza, el tronco, los brazos y las piernas son partes de nuestro cuerpo. Las manos están al final de los brazos y los pies al final de las piernas.',
        'Muchas partes nos ayudan a hacer cosas distintas. Con las manos podemos sostener un lápiz y con los pies podemos dar un paso.',
        [['Cabeza', 'Allí están los ojos, la nariz y la boca.', 'magnifier'], ['Manos', 'Sostienen y exploran.', 'paint'], ['Pies', 'Nos ayudan a apoyarnos y movernos.', 'flag']],
        'Señala una parte de tu cuerpo y cuenta para qué la usas.',
        paper('Coloca los nombres cabeza, tronco, manos y pies sobre la silueta.',
          'El estudiante ubica las cuatro partes y nombra una acción que puede hacer.',
          'Observen la silueta y señalen una parte en el dibujo y en su propio cuerpo.',
          'Coloquen las tarjetas recortables en su lugar. Intercámbienlas y corrijan una posición.',
          'Cada pareja elige una acción como sostener o dar un paso y explica qué parte usa.'),
        'Ubica las partes en la silueta', 'Elige una tarjeta y toca su lugar. También puedes arrastrarla hasta el punto.'),
      lesson('veo-oigo-toco', 'Veo, oigo y toco', 'Tres sentidos', ['magnifier', 'bell'],
        'La vista nos ayuda a notar el color y la forma. El oído nos ayuda a reconocer sonidos. Con el tacto podemos sentir si una superficie es lisa o rugosa.',
        'Podemos usar varios sentidos para explorar el mismo objeto. Cada uno nos da una pista diferente.',
        [['Vista', 'Reconoce el color.', 'magnifier'], ['Oído', 'Percibe un sonido.', 'bell'], ['Tacto', 'Percibe la textura.', 'paint']],
        'Describe una pista que puedas descubrir con la vista y otra con el tacto.',
        paper('Dibuja un objeto y marca una cosa que puedes ver y otra que puedes sentir.',
          'El estudiante relaciona color o forma con vista, sonido con oído y textura con tacto.',
          'Elijan objetos del salón y digan su color, forma y textura.',
          'El docente produce un sonido conocido detrás de una hoja. Describan qué pista oyeron.',
          'Con la mano, comparen una tela y un papel. Expliquen cuál se siente más suave.'),
        'Elige el sentido que da la pista', 'Escucha o lee la situación y marca vista, oído o tacto.'),
      lesson('huelo-saboreo', 'Huelo y saboreo', 'Olor y sabor', ['flower2', 'basket'],
        'Con el olfato percibimos olores como el de una flor. Con el gusto percibimos sabores como dulce, ácido o salado.',
        'Al comer, el olor también aporta información. En la práctica hablaremos de alimentos conocidos y observaremos las imágenes.',
        [['Olfato', 'Percibe olores.', 'flower2'], ['Gusto', 'Percibe sabores.', 'basket'], ['Juntos', 'Olor y sabor aportan pistas distintas.', 'magnifier']],
        'Piensa en el olor de una naranja y en el sabor de una naranja.',
        paper('Une nariz con olor y lengua con sabor. Dibuja un alimento conocido.',
          'El estudiante distingue aroma de sabor y puede dar un ejemplo de cada uno.',
          'Lean dos frases como «huele a pan» y «es dulce». Clasifíquenlas por sentido.',
          'Dibujen un alimento conocido. Una pareja describe su olor y otra recuerda su sabor.',
          'Expliquen qué pista cambiaría si solo pudieran mirar el alimento.'),
        '¿Huele o sabe?', 'Relaciona cada pista con el olfato o el gusto.'),
      lesson('pistas-sentidos', 'Pequeños detectives de los sentidos', 'Investigar', ['magnifier', 'compass'],
        'Una observación cuenta una pista que puedes comprobar. El color, un sonido o la textura te ayudan a descubrir un objeto.',
        'Primero describe la pista. Luego propone una respuesta y mira si las pistas juntas la apoyan.',
        [['Observar', 'Encuentra una pista.', 'magnifier'], ['Comparar', 'Reúne otra pista.', 'compass'], ['Comprobar', 'Revisa tu respuesta.', 'flag']],
        'Di «Creo que es… porque…» y agrega la pista que encontraste.',
        paper('Dibuja un objeto misterioso y escribe o dicta dos pistas comprobables.',
          'El estudiante diferencia la pista de su idea y usa dos observaciones para explicar la respuesta.',
          'El docente cubre un objeto del salón con una tela. Den una pista por turno.',
          'El grupo dice qué podría ser basándose en lo que observó. Destapen el objeto para comprobarlo.',
          'En parejas inventen un segundo caso. Dibujen dos pistas antes de contar de qué objeto se trata.'),
        'Resuelve el misterio', 'Descubre dos pistas y elige el objeto que coincide con las dos.'),
    ], [bodyImage]);

  cuerpo.meta.cover = bodyImage;
  cuerpo.meta.stationPrefix = "bio-1-sentidos";
  cuerpo.parts[0].steps[0].demo = 'primary-body-study';
  window.PrimaryUnits = { [ruedas.meta.slug]: ruedas, [cuerpo.meta.slug]: cuerpo };
})();
