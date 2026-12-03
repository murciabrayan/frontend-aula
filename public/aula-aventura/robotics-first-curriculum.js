'use strict';
(() => {
  window.RoboticsFirstSprites = ['cardbot', 'battery-pack', 'clip-lead', 'foil-pad', 'lion',
    'elephant', 'zebra', 'parrot', 'basketball', 'hoop', 'foil-piano', 'boxbot'];
  const officialGuide = 'https://makeymakey.com/blogs/how-to-instructions/first-time-set-up-basic-how-to-guide';
  window.RoboticsFirstHabitats = [
    ['sabana', 'Sabana', 'Tiene pastos, pocos árboles y una temporada con poca lluvia.', 'lion', 'León'],
    ['selva', 'Selva', 'Llueve mucho. Hay árboles altos y plantas muy juntas.', 'parrot', 'Guacamaya'],
    ['desierto', 'Desierto', 'Llueve muy poco. Aquí vemos dunas de arena.', 'camel', 'Camello'],
    ['humedal', 'Humedal', 'El agua cubre parte del suelo. Hay juncos y animales cerca del agua.', 'capybara', 'Chigüiro'],
    ['tundra', 'Tundra', 'Hace mucho frío. Hay nieve y plantas pequeñas en lugar de árboles altos.', 'polar-bear', 'Oso polar'],
    ['montana', 'Montaña', 'El terreno sube y tiene laderas altas y rocosas.', 'mountain-goat', 'Cabra montés'],
  ];
  const workshops = {
    robots: {
      sketch: ['Mi robot', 'Dibuja un robot que conozcas. Señala en tu dibujo qué parte puede notar algo y cuál se mueve.'],
      title: 'Construye a C.R.A.S.H.',
      materials: 'Cartón, papel, tijeras escolares, pegamento y lápices de colores.',
      visual: 'model',
      steps: [
        ['Prepara las cajas', 'Forma un cubo grande con cartón para el cuerpo y otro mediano para la cabeza. También puedes usar dos cajas recicladas.', 'carton'],
        ['Arma el chasis', 'Pega la cabeza sobre el cuerpo. Deja una base firme para que el robot pueda mantenerse de pie.', 'crash'],
        ['Añade las extremidades', 'Corta dos tiras de cartón para los brazos y dos para las piernas. Fíjalas al cuerpo.', 'crash'],
        ['Dibuja los detalles', 'Dibuja en papel los ojos, los sensores, la batería, el control y los cables. Recorta los detalles y pégalos sobre el robot.', 'crash'],
        ['Muéstralo al grupo', 'Señala el sensor, el actuador y el control. Explica qué haría cada uno en un robot que sí se mueve.', 'crash'],
      ],
      check: 'La maqueta se sostiene y permite señalar qué representa cada pieza. Guarda el robot para el tablero de flechas.',
    },
    placa: {
      sketch: ['Tres aparatos con circuitos', 'Dibuja tres aparatos que tengan un circuito. Cuenta para qué sirve uno de ellos.'],
      title: 'Conecta y prueba la placa',
      materials: 'Makey Makey Classic, su cable USB de datos y cables con pinzas cocodrilo.',
      visual: 'board',
      steps: [
        ['Busca las entradas', 'Ubica las cuatro flechas, SPACE, CLICK y la franja EARTH de la placa. Observa la foto y señala esas mismas partes en tu placa.'],
        ['Enchufa el USB', 'Con el docente, conecta el puerto USB de la placa al computador. Coloca la placa sobre una mesa seca.'],
        ['Conecta Tierra', 'Sujeta una pinza a EARTH. Con la guía del docente, sostén la punta metálica libre de ese cable para completar la prueba.'],
        ['Comprueba Espacio', 'Mientras sostienes la punta de Tierra, toca SPACE. Suelta y vuelve a tocar. Observa la luz de la placa y la respuesta en la actividad.'],
        ['Prueba las flechas', 'Toca cada flecha con Tierra conectada y escucha el piano del Aula. Alterna teclas e inventa una melodía corta. CLICK equivale a un clic del mouse.'],
      ],
      check: 'Solo llega una señal cuando haces contacto con la entrada y Tierra. El docente comprueba una entrada por vez.',
    },
    senales: {
      sketch: ['Tres señales visuales', 'Inventa y dibuja tres señales para comunicar mensajes. Pide a otra persona que trate de leerlas.'],
      title: 'Construye el tablero de direcciones',
      materials: 'C.R.A.S.H., cartón, regla, papel aluminio, pegamento, tijeras, Makey Makey y seis cables con pinzas.',
      visual: 'arrows',
      steps: [
        ['Mide el tablero', 'Marca en cartón un cuadrado de 20 × 20 cm. Recórtalo con ayuda del docente.', 'carton'],
        ['Pega cuatro flechas', 'Recorta cuatro flechas de aluminio. Pégalas mirando arriba, abajo, izquierda y derecha. Deja cartón visible entre ellas para que el aluminio no se toque.', 'tablero'],
        ['Prepara los pies', 'Recorta dos rectángulos de aluminio y pega uno debajo de cada pie de C.R.A.S.H. Deja metal a la vista para sujetar las pinzas.', 'tablero'],
        ['Conecta las entradas', 'Con el docente, conecta cada flecha de aluminio a su flecha correspondiente de la placa. Conecta el aluminio de ambos pies a EARTH.'],
        ['Haz caminar al robot', 'Apoya un pie de aluminio sobre una sola flecha. Verifica que la tripulante avance en esa dirección. Levanta el pie antes de probar otra flecha.'],
      ],
      wiring: [['↑ ↓ ← →', 'Cada flecha de aluminio', 'Entrada de la misma dirección'], ['EARTH', 'Metal bajo los dos pies', 'Tierra de la placa']],
      check: 'Las flechas están separadas. Cada pisada mueve al personaje en la dirección prevista y el personaje se detiene al levantar el pie.',
    },
    botones: {
      sketch: ['Aparatos con botones', 'Dibuja aparatos que llevan botones. Marca el botón con color y cuenta qué pasa cuando lo presionas.'],
      title: 'Fabrica un pulsador de foami',
      materials: 'Foami o goma EVA, papel aluminio, regla, tijeras, pegamento, Makey Makey y dos cables con pinzas.',
      visual: 'switch',
      steps: [
        ['Corta las bases', 'Mide y corta dos cuadrados de foami de 10 × 10 cm. Con ayuda del docente, recorta dos círculos de aluminio del tamaño de una moneda.', 'pulsador'],
        ['Haz los contactos', 'Recorta dos tiras de aluminio de 6 × 1 cm. Coloca un círculo y una tira en cada base. Haz que el extremo de la tira toque su círculo, dejando aluminio a la vista.', 'pulsador'],
        ['Junta los bordes', 'Pon las caras de aluminio hacia adentro, con las tiras saliendo por lados opuestos. Pega solo los bordes y deja un espacio de aire entre los círculos.'],
        ['Conecta las dos tiras', 'Con el docente, conecta la placa al computador por USB. Une una tira a SPACE y la otra a EARTH.'],
        ['Presiona y suelta', 'Prueba que la señal llegue solo al apretar. Al soltar, los círculos se separan. Usa el pulsador para saltar y vuelve a soltarlo antes del siguiente salto.'],
      ],
      wiring: [['SPACE', 'Primera tira de aluminio', 'Espacio en la placa'], ['EARTH', 'Segunda tira de aluminio', 'Tierra de la placa']],
      check: 'El pulsador envía Espacio al cerrarse y deja de enviarlo al soltarlo. Si queda activo, el profesor revisa si los círculos se tocan en reposo.',
    },
    safari: {
      sketch: ['Dibuja el safari que salió', 'Gira la ruleta. Mira el paisaje y dibuja un animal que pueda vivir allí.'],
      title: 'Arma una maqueta de la sabana',
      materials: 'Cartón, una hoja, plastilina, colores, tijeras escolares, pegamento, papel aluminio y Makey Makey con USB y seis cables con pinzas.',
      visual: 'safari',
      steps: [
        ['Prepara la base', 'Marca el tamaño de una hoja sobre el cartón y recorta la base. Dibuja pasto seco y una acacia en la hoja. Pega tu paisaje a la base.', 'carton'],
        ['Modela cinco animales', 'Haz con plastilina un león, un rinoceronte, una jirafa, una cebra y un búfalo. Colócalos separados sobre la maqueta.', 'safari'],
        ['Asigna una entrada a cada animal', 'Con el docente, conecta la placa por USB. Conecta los animales a las cuatro flechas y Espacio según la tabla. Si una plastilina no conduce, añade una pieza de aluminio visible para tocar.'],
        ['Prueba la respuesta', 'Sujeta el extremo metálico del cable de EARTH y toca un animal por vez. En Sonidos de la sabana, el animal que corresponde a la entrada se anima.'],
        ['Comprueba y cambia de hábitat', 'Comprueba las cinco entradas. Si la que tocas activa otra figura, revisa el cable. Para ampliar, gira otra vez la ruleta y modela un animal del paisaje nuevo.', 'safari'],
      ],
      wiring: [['←', 'León', 'Izquierda'], ['↑', 'Rinoceronte', 'Arriba'], ['↓', 'Jirafa', 'Abajo'], ['→', 'Cebra', 'Derecha'], ['SPACE', 'Búfalo', 'Espacio'], ['EARTH', 'Pinza de contacto', 'Tierra de la placa']],
      check: 'Al tocar cada figura con Tierra conectada se anima el animal esperado. Los animales o sus contactos se mantienen separados.',
    },
    baloncesto: {
      sketch: ['Dibuja la cancha', 'Dibuja una cancha, un jugador que bota el balón y la pelota atravesando el aro.'],
      title: 'Construye una canasta que suma puntos',
      materials: 'Cartón, aluminio, regla, tijeras escolares, pegamento, papel y Makey Makey con USB y dos cables con pinzas.',
      visual: 'canasta',
      steps: [
        ['Traza la cancha', 'Recorta una base de cartón de 25 × 15 cm y dibuja las líneas de tu cancha.', 'carton'],
        ['Arma el aro y el soporte', 'Para el soporte, corta tres tiras de 15 × 1 cm y júntalas como un trípode. Usa otra tira de 12 × 1 cm para formar el aro. Pega el aro al soporte y el soporte a la base.', 'canasta'],
        ['Prepara la red conductora', 'Recorta dos piezas de aluminio de 4 × 10 cm. Ponlas en lados opuestos del aro y deja un espacio entre ellas. Haz una pelota de aluminio liviana que pueda tocar ambas piezas al encestar.', 'canasta'],
        ['Conecta la canasta', 'Con el docente, conecta USB al computador. Sujeta una pinza a la primera pieza de aluminio y a SPACE. Une la otra pieza a EARTH. Las dos piezas deben quedar separadas antes de lanzar.'],
        ['Haz dos pruebas', 'En Tiros libres elige Usar canasta real. Lanza al aro y retira la pelota después de cada enceste. Luego lanza fuera del aro para comprobar que el contador se quede igual.'],
      ],
      wiring: [['SPACE', 'Una mitad de la red de aluminio', 'Espacio en la placa'], ['EARTH', 'La otra mitad, separada', 'Tierra de la placa']],
      check: 'Solo se suma un punto cuando la pelota une las dos piezas. Al retirarla, la señal se libera y puedes encestar de nuevo.',
    },
    musica: {
      sketch: ['Dibuja algo que suene', 'Dibuja un objeto que produzca sonido y un instrumento. Señala qué parte vibra cuando lo tocas.'],
      title: 'Construye un piano de seis contactos',
      materials: 'Cartón, aluminio, regla, pegamento, tijeras escolares, colores y Makey Makey con USB y siete cables con pinzas.',
      visual: 'piano',
      steps: [
        ['Mide la base', 'Recorta un rectángulo de cartón de 30 × 15 cm.', 'carton'],
        ['Recorta seis tiras', 'Corta seis tiras de aluminio de 12 × 3 cm. Pégalas en el cartón una al lado de otra, sin que se toquen.', 'piano'],
        ['Etiqueta y conecta', 'Marca cada tira con su nota. Con el docente, conecta una tira por entrada. La séptima pinza va a EARTH. La tabla muestra la nota de cada entrada.'],
        ['Toca las seis notas', 'En Música, sujeta la punta metálica de Tierra y prueba una tira por vez. Para la tira de CLICK, deja el puntero sobre la tecla La del Aula.'],
        ['Crea una melodía', 'Toca tres o más notas en un orden que elijas. Pídele a una pareja que repita tu melodía y pruebe qué cambia si toca las mismas notas en otro orden.', 'piano'],
      ],
      wiring: [['←', 'Do', 'Izquierda'], ['↑', 'Re', 'Arriba'], ['↓', 'Mi', 'Abajo'], ['→', 'Fa', 'Derecha'], ['SPACE', 'Sol', 'Espacio'], ['CLICK', 'La', 'Clic con el puntero sobre La'], ['EARTH', 'Pinza de contacto', 'Tierra de la placa']],
      check: 'Cada tira suena solo al tocarla con Tierra conectada. Si dos notas suenan juntas, separa las tiras y prueba cada una.',
    },
    'creati-bot': {
      sketch: ['Diseña a Flip', 'Dibuja a Flip y señala dónde pondrías las cuatro flechas.'],
      title: 'Construye a Flip con cajas',
      materials: 'Cajas de cartón, material reciclable, papel aluminio, foami, regla, tijeras, pegamento y Makey Makey con USB y cinco cables con pinzas.',
      visual: 'flip',
      steps: [
        ['Arma el cuerpo en equipo', 'Apila y fija cajas hasta formar un robot cerca de la altura del grupo. Dale una base ancha y estable. Decora la cara y el cuerpo.', 'flip'],
        ['Prepara las cuatro flechas', 'Recorta cuatro flechas de cartón y cúbrelas con aluminio. Corta cuatro tiras de aluminio de 6 cm. Una tira debe tocar el aluminio de cada flecha.', 'tablero'],
        ['Pasa las tiras por el pecho', 'Con ayuda del docente, prepara cuatro ranuras. Fija las flechas en el centro del cuerpo y pasa las tiras al interior. Que no se toquen entre ellas.', 'flip'],
        ['Conecta y prueba', 'Conecta USB al computador y una pinza a cada entrada de dirección. Une cada cable con la tira de la flecha correspondiente. La quinta pinza se conecta a EARTH.'],
        ['Recoge los materiales', 'Sujeta el extremo metálico de Tierra y toca una flecha por vez. Guía a Astro hasta los materiales y esquiva a los extraterrestres. Cambien de rol para que otra persona pruebe el control.'],
      ],
      wiring: [['↑ ↓ ← →', 'Cada tira del pecho', 'Entrada de la misma dirección'], ['EARTH', 'Pinza de contacto', 'Tierra de la placa']],
      check: 'Al tocar una flecha se produce el movimiento previsto. Suelta la flecha antes de tocar otra y verifica las cuatro direcciones.',
    },
  };
  const classes = [
    ['robotica-makey-makey', 'Introducción a Makey Makey', ['cardbot', 'clip-lead'],
      'Conoce las partes de un robot, explora la placa y fabrica un control para jugar.',
      'Cartón reciclado, papel, foami, aluminio, regla, tijeras escolares, pegamento y lápices. Para probar, Makey Makey Classic, su USB y pinzas cocodrilo.',
      [
        ['robots', 'Los robots', 'Robots', ['cardbot', 'battery-pack'],
          'Un robot es una máquina que hace tareas siguiendo instrucciones. El sensor nota lo que pasa cerca, como un obstáculo. La unidad de control usa esa señal y sigue sus instrucciones. Un actuador, como un motor, hace una acción.',
          'La batería puede dar energía al robot. Los cables llevan energía o señales entre sus partes. El chasis es la estructura que sostiene todo. En C.R.A.S.H. vamos a representar sus piezas con cartón y papel.',
          ['Dibujen un robot que recuerden y digan qué podría hacer.', 'Dibujen las seis partes en tarjetas. Pongan cada tarjeta junto a su función en el dibujo.', 'Construyan a C.R.A.S.H. con cartón y papel. Señalen sus partes en la maqueta.'],
          'Señala qué parte ayuda a ver, cuál mueve el robot y cuál le da energía.',
          'Un sensor nota algo del entorno. Un actuador hace una acción. La batería suministra energía.',
          'Conoce las partes', 'Relaciona cada parte con su trabajo.',
          'Arma el robot de cartón', 'Arrastra las piezas o toca una pieza y luego su lugar.'],
        ['placa', 'La placa Makey Makey', 'La placa', ['clip-lead', 'foil-piano'],
          'Dentro de una linterna, un camino une la batería con la bombilla. Cuando el botón cierra ese camino, la electricidad puede pasar. A ese camino le llamamos circuito. Un juguete con luces o una radio también tienen circuitos.',
          'Makey Makey detecta cuándo cerramos el camino entre una entrada y Tierra. El USB conecta la placa al computador. Las flechas y Espacio envían teclas. CLICK envía un clic del mouse y EARTH dice dónde conectar Tierra.',
          ['Dibujen tres objetos que tengan circuitos.', 'Señalen las flechas, Espacio, Clic, Tierra y el puerto USB de la placa. Luego conéctenla con el docente.', 'Prueben Espacio. Comparen qué ocurre al tocar y al soltar el contacto.'],
          'Une con un lápiz USB, Tierra y Espacio con su función.',
          'USB conecta al computador. Tierra es el punto de retorno del circuito. Espacio indica qué tecla enviará.',
          'Conecta la placa', 'Coloca USB, Tierra y Espacio en el simulador. Luego prueba el contacto.',
          'El piano de las señales', 'Explora las notas. Inventa una melodía y prueba la secuencia que te propone la lechuza.',
          [['Ver el montaje de la placa con el docente', officialGuide]]],
        ['senales', 'Enviando señales', 'Señales', ['foil-pad', 'clip-lead'],
          'Una señal comunica un mensaje. Una luz es una señal visual, una campana es auditiva y una vibración se siente al tocar. Una señal electrónica lleva un mensaje usando electricidad.',
          'Al pulsar una tecla, el teclado envía una señal electrónica al computador. Al tocar una flecha de aluminio con el pie del robot, Makey Makey puede enviar la misma tecla. El juego decide hacia dónde se mueve el personaje.',
          ['Dibujen señales para avanzar, parar y volver. Señalen qué aparatos del salón envían señales electrónicas.', 'Construyan cuatro flechas sobre cartón. Con el docente, conecten sus zonas de aluminio a la placa.', 'Prueben cada flecha por separado y luego guíen al astronauta por turnos.'],
          'Dibuja la flecha que usarías para ir arriba. Traza una ruta hasta la meta.',
          'La flecha debe activar la dirección indicada. Se prueba una por una antes de jugar.',
          '¿Cómo llega la señal?', 'Relaciona lo que vemos, oímos y sentimos. Busca también un aparato que envíe una señal.',
          'El camino del astronauta', 'Usa las flechas del teclado, de la placa o de la pantalla para llegar a la nave.'],
        ['botones', 'Creando botones', 'Botones', ['foil-pad', 'battery-pack'],
          'Un botón puede juntar dos partes de un circuito. Al soltarlo, las partes se separan y el circuito se abre otra vez.',
          'Podemos hacer un botón con foami y dos superficies de aluminio separadas. Al apretar se tocan. La placa envía Espacio mientras están en contacto.',
          ['Dibujen un aparato con botones. Luego clasifiquen dibujos de objetos que tienen botones y objetos que no tienen.', 'Armen el pulsador de foami. El docente conecta Espacio y Tierra a las dos tiras de aluminio.', 'Aprieten y suelten. Si la señal se libera al soltar, usen el pulsador para saltar.'],
          'Compara un botón abierto con uno presionado. ¿Cuándo se envía la señal?',
          'La señal se envía cuando el contacto cierra el circuito. Para otro salto, se suelta y se vuelve a apretar.',
          'Pulsa y suelta', 'Busca un botón en el salón. Después prueba cómo se cierra el contacto en el simulador.',
          'Salta hasta el portal', 'Pulsa Espacio o usa tu pulsador para saltar los obstáculos. Suelta después de cada salto.'],
        ['repaso-placa', 'Repaso de Makey Makey', 'Repaso', ['cardbot', 'foil-pad'],
          'Los sensores notan, el control sigue instrucciones y los actuadores responden. La batería da energía, el chasis sostiene y los cables unen. En un circuito cerrado, la electricidad puede pasar por el camino completo.',
          'En la placa, USB va al computador. Al unir una flecha, Espacio o Clic con Tierra, llega esa señal. Las luces, sonidos, vibraciones y teclas son ejemplos de señales visuales, auditivas, táctiles y electrónicas.',
          ['Pongan sobre la mesa el robot y un control de la clase.', 'Una pareja nombra una parte y otra explica o demuestra cómo funciona.', 'Cambien de turno y digan qué arreglarían si no llega la señal.'],
          'Ordena tres dibujos: presiono, llega una tecla y el personaje responde.',
          'El control envía una entrada. El computador reconoce la tecla. Después el juego responde.',
          'La ruta de una señal', 'Ordena lo que pasa desde el botón hasta el movimiento.',
          'El control que funciona', 'Prueba dos entradas distintas y elige qué revisar si falla una conexión.'],
      ]],
    ['robotica-creati-labs', 'Creati Labs', ['boxbot', 'foil-piano'],
      'Construye animales, una canasta, un piano y un robot que respondan al tocarlos.',
      'Cartón, cajas, colores, plastilina, papel aluminio y foami. Para conectar, Makey Makey Classic y pinzas.',
      [
        ['safari', 'El safari', 'Safari', ['lion', 'elephant'],
          'En un safari, un guía ayuda a observar animales salvajes en libertad y en el lugar donde viven. Un zoológico cuida animales en espacios preparados por personas.',
          'Sabana, selva, desierto, humedal, tundra y montaña son hábitats distintos. El agua, la temperatura y las plantas nos dan pistas sobre qué animales pueden vivir en cada lugar.',
          ['Comparen los seis hábitats y nombren un animal que pueda vivir en cada uno.', 'Saquen un nombre al azar de una bolsa con los seis hábitats. Dibujen el paisaje que salió y un animal de allí.', 'Armen la maqueta de sabana y modelen cinco animales. Sigan la ficha de montaje y prueben cada entrada.'],
          'Mira los paisajes. ¿Cuál tiene dunas? ¿Cuál tiene agua y juncos?',
          'Cada entrada debe activar al animal que le corresponde. El paisaje ayuda a reconocer su hábitat.',
          '¿Cuáles son animales salvajes?', 'Selecciona los animales que viven en libertad en su hábitat.',
          'Sonidos de la sabana', 'Usa el teclado o los contactos de tu maqueta. Prueba los cinco animales.'],
        ['baloncesto', 'El baloncesto', 'Canasta', ['hoop', 'basketball'],
          'El baloncesto se juega en una cancha. Los jugadores botan el balón para desplazarse. Encestan cuando el balón pasa por el aro hacia la red.',
          'Nuestra canasta tiene dos contactos de aluminio separados. Cuando la pelota de aluminio toca los dos, cierra el circuito. El programa recibe Espacio y suma un punto.',
          ['Dibujen la cancha, el aro y una pelota que bota.', 'Construyan la canasta de cartón y su red de dos contactos. La ficha de montaje indica las medidas y los cables.', 'Comparen un enceste con un tiro que cae fuera. Retiren la pelota y prueben de nuevo.'],
          'Dibuja la pelota antes y después de pasar por el aro. Rodea cuándo se suma el punto.',
          'El punto se suma cuando llega la señal de enceste. Un tiro por fuera no cierra el contacto.',
          '¿Fue canasta?', 'Mira dónde quedó la pelota y decide si debe sumar un punto.',
          'Tiros libres', 'Elige canasta real para probar tu montaje. Para jugar en pantalla, pulsa Espacio al alinear el tiro.'],
        ['musica', 'El sonido y la música', 'Música', ['foil-piano', 'foil-pad'],
          'Cuando algo vibra, se mueve rápidamente de un lado a otro. Las vibraciones pueden viajar por el aire y llegar a nuestros oídos como sonido.',
          'La música organiza sonidos y silencios con un ritmo. Una melodía tiene notas en un orden. Prueba el piano de seis teclas y escucha qué cambia al tocar una nota distinta.',
          ['Dibujen objetos que suenen. Señalen cuáles son instrumentos y expliquen qué parte vibra en uno de ellos.', 'Armen seis teclas de aluminio sobre cartón. Sigan la tabla de flechas, Espacio y Clic de la ficha de montaje.', 'Toquen tres notas en un orden y pasen la melodía a otra pareja para que la repita.'],
          'Inventa una melodía de tres flechas. Pídele a tu compañero que siga tu orden.',
          'La melodía cambia si se cambia una nota o su orden. Cada tecla debe conservar su sonido.',
          'Instrumentos y otros sonidos', 'Encuentra cuáles objetos se usan para tocar música.',
          'Toca una melodía', 'Explora las seis notas. Luego sigue la secuencia que aparece en el piano.'],
        ['creati-bot', 'Un nuevo CreatiBot', 'CreatiBot', ['boxbot', 'foil-pad'],
          'Un robot grande se puede construir en equipo. Una persona sostiene, otra dibuja y otra prueba las señales.',
          'Flip es un robot de cajas con cuatro flechas en el pecho. Sus flechas envían las direcciones al juego. Astro se mueve cuando recibe la señal.',
          ['Hagan una estatua en grupo y adivinen qué representa.', 'Armen a Flip con cajas estables. Sigan la ficha para añadir las flechas, pasar las tiras y conectar la placa.', 'Cambien de rol y guíen a Astro para recoger materiales evitando a los extraterrestres.'],
          'Dibuja tu robot de cajas y marca el lugar de sus controles.',
          'Las cuatro flechas tienen trabajos distintos. Cada compañero puede demostrar una prueba.',
          'Construimos en equipo', 'Relaciona cada tarea con lo que necesita el grupo.',
          'Astro en la Luna', 'Controla a Astro con las flechas de Flip o las del teclado. Recoge las tres piezas.'],
        ['repaso-labs', 'Repaso de Creati Labs', 'Repaso', ['parrot', 'basketball'],
          'En un safari vemos animales en libertad en su hábitat. En el zoológico los vemos en espacios preparados por personas. En baloncesto, botamos la pelota en la cancha y encestamos cuando pasa por el aro.',
          'El sonido nace de una vibración y la música organiza sonidos con ritmo. Armamos los juegos en equipo. Tocamos un control, la placa envía una entrada y el programa decide la respuesta.',
          ['Pongan un dibujo de cada invento sobre la mesa.', 'Una persona representa un control y otra actúa como el programa que responde.', 'Elijan un invento nuevo y expliquen qué se toca y qué debe ocurrir.'],
          'Dibuja un invento, la entrada que usará y la respuesta que quieres ver u oír.',
          'Un invento funciona cuando su control provoca la respuesta que se planeó.',
          '¿Qué hace cada invento?', 'Relaciona el safari, la canasta, el piano y el robot con su respuesta.',
          'El festival de los inventos', 'Prueba un sonido, un enceste y una respuesta del robot en el mismo tablero.'],
      ]],
  ];
  function makePart([id, title, short, art, concept, example, offline, challenge, check,
    firstTitle, firstAction, secondTitle, secondAction, links]) {
    const [first, second, third] = offline;
    return {
      id, title, name: title, short, art, description: concept,
      offlineActivity: { steps: offline, challenge, check },
      steps: [
        { id: id + '-idea', title, body: [concept, example], prompt: 'Señalen el dibujo y expliquen qué hace.',
          demo: 'second-grade-concept', demoProps: { cards: [[0, 'Mira', concept, art[0]], [1, 'Así funciona', example, art[1]]] }, links },
        { id: id + '-equipo', title: 'Construyamos en equipo', body: [first, second], prompt: third,
          demo: 'second-grade-flow', demoProps: { art: art[0], flow: offline } },
        { id: id + '-prueba', title: firstTitle, instruction: firstAction, game: 'rb1-' + id + '-a' },
        { id: id + '-juego', title: secondTitle, instruction: secondAction, game: 'rb1-' + id + '-b' },
      ],
    };
  }
  function addWorkshop(part) {
    const workshop = workshops[part.id];
    if (!workshop) {
      if (part.id === 'repaso-labs') {
        part.steps.splice(1, 0, { id: 'repaso-labs-habitats', title: 'Repasa los hábitats',
          body: ['Observa el agua, las plantas y el suelo. Cuenta qué pistas te ayudan a reconocer cada hábitat.'],
          prompt: 'Elige un paisaje y nombra un animal que pueda vivir allí.', demo: 'robotics-habitats' });
      }
      return part;
    }
    const [idea, , practice, game] = part.steps;
    const [drawingTitle, drawingPrompt] = workshop.sketch;
    const drawing = { id: part.id + '-dibujo', title: drawingTitle, body: [drawingPrompt],
      prompt: part.id === 'safari' ? 'Gira y abre la pizarra del paisaje que te salió.' : 'Usa la pizarra o dibuja en papel. Comparte tu idea con el grupo.',
      demo: part.id === 'safari' ? 'robotics-habitat-sketch' : 'robotics-sketch', demoProps: { filename: part.id + '-primero' } };
    const build = { id: part.id + '-equipo', title: workshop.title, body: [workshop.materials],
      prompt: 'Lee un paso y hazlo en tu mesa antes de pasar al siguiente.',
      demo: 'robotics-build', demoProps: { workshop } };
    const practiceBeforeBuilding = { ...practice, earlyPractice: true };
    part.workshop = workshop;
    switch (part.id) {
      case 'robots':
        part.steps = [idea, drawing, practiceBeforeBuilding, { ...game, earlyPractice: true }, build];
        break;
      case 'placa': {
        const [circuit, board] = idea.body;
        const circuitIdea = { ...idea, title: '¿Qué es un circuito?', body: [circuit],
          prompt: 'Señala qué sucede cuando el camino de una linterna está abierto o cerrado.',
          demoProps: { cards: [
            [0, 'Camino abierto', 'El botón separa el contacto y la bombilla se apaga.', 'clip-lead'],
            [1, 'Camino cerrado', 'El contacto queda unido y la bombilla enciende.', 'battery-pack'],
          ] } };
        const boardIdea = { id: 'placa-entradas', title: 'Conoce la placa Makey Makey', body: [board],
          prompt: 'Elige una parte de la foto y búscala en tu placa.', demo: 'robotics-photo', links: idea.links };
        part.steps = [{ ...circuitIdea, links: undefined }, drawing, boardIdea, build, practice, game];
        break;
      }
      case 'safari': {
        const safariIdea = { ...idea, body: [idea.body[0]],
          prompt: 'Compara dónde viven los animales de un safari y de un zoológico.',
          demoProps: { cards: [
            [0, 'Safari', 'Observamos animales libres en su hábitat, acompañados por un guía.', 'lion'],
            [1, 'Zoológico', 'Visitamos animales que las personas cuidan en espacios preparados.', 'elephant'],
          ] } };
        const habitats = { id: 'safari-habitats', title: 'Conoce seis hábitats',
          body: ['Un hábitat es el lugar donde un ser vivo encuentra lo que necesita para vivir. Mira el agua, las plantas y el clima de cada paisaje.',
            'La sabana y la selva tienen árboles, pero reciben lluvias diferentes. El desierto y la tundra pueden tener poca lluvia, aunque se sienten muy distintos.'],
          prompt: 'Explora las seis tarjetas. Después podrás dibujar el paisaje que te toque.',
          demo: 'robotics-habitats' };
        part.steps = [safariIdea, practiceBeforeBuilding, habitats, drawing, build, game];
        break;
      }
      case 'creati-bot': {
        const statue = { id: 'creati-bot-estatua', title: 'Hagan una estatua en equipo',
          body: ['Elijan un animal, un objeto o un deporte. Utilicen sus cuerpos para representarlo juntos.'],
          prompt: 'Otra pareja intenta adivinar la estatua antes de que ustedes cuenten su idea.',
          demo: 'second-grade-flow', demoProps: { art: 'boxbot', flow: ['Elijan qué representar.', 'Acuerden qué hace cada persona.', 'Formen la estatua y dejen que otra pareja la adivine.'] } };
        part.steps = [idea, statue, drawing, practiceBeforeBuilding, build, game];
        break;
      }
      case 'senales':
      case 'botones':
      case 'musica':
        part.steps = [idea, drawing, practiceBeforeBuilding, build, game];
        break;
      default:
        part.steps = [idea, drawing, build, practice, game];
    }
    return part;
  }
  window.RoboticsFirstClasses = Object.fromEntries(classes.map(([slug, title, art, intro, materials, specs], index) => {
    const number = String(index + 1).padStart(2, '0');
    const parts = specs.map(makePart).map(addWorkshop);
    return [slug, {
      version: 'ROB-1-C' + number + '-v1', meta: { slug, title, art, number, ordinal: ['Primera', 'Segunda'][index], subject: 'robotica' },
      intro, materials, parts, closing: '¡Clase completada!', loading: 'Preparando los juegos y las ilustraciones.',
      summary: 'Cuéntenle al grupo qué construyeron, qué tecla enviaron y qué sucedió al probarla.',
      guide: parts.map(part => part.offlineActivity.check),
      assets: ['assets/robotics-first-sprites-v1.png', 'assets/fifth-grade-sprites-v2.png', 'assets/fourth-grade-sprites-v1.png',
        'assets/second-grade-hardware-v1.png', 'assets/second-grade-programming-v1.png', 'assets/owl-atlas.png',
        'assets/robotica-montajes-makey-v1.png',
        ...(index === 0 ? ['assets/makey-makey-clasica-foto.jpg', 'assets/pinzas-cocodrilo-foto.jpg'] :
          ['assets/robotica-montajes-creati-v1.png', 'assets/robotica-habitats-v1.png'])],
    }];
  }));
})();
