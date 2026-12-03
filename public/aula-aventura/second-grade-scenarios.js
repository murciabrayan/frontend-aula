'use strict';
(() => {
  const q = (prompt, art, answer, choices, extra = {}) => ({ type: 'choice', prompt, art, answer, choices, ...extra });
  const match = (prompt, pairs, extra = {}) => ({ type: 'match', prompt, pairs, ...extra });
  const sort = (prompt, bins, cards, extra = {}) => ({ type: 'sort', prompt, bins, cards, ...extra });
  const order = (prompt, steps, extra = {}) => ({ type: 'order', prompt, steps, ...extra });
  const program = (prompt, art, expected, palette, extra = {}) => ({ type: 'program', prompt, art, expected, palette, ...extra });
  const nested = (prompt, art, outer, inner, action, actions, extra = {}) => ({ type: 'nested', prompt, art, expected: { outer, inner, action }, actions, ...extra });
  const design = (prompt, art, fields, extra = {}) => ({ type: 'design', prompt, art, fields, ...extra });
  const evidence = (prompt, scene, clues, extra = {}) => ({ type: 'evidence', prompt, scene, clues, ...extra });
  const game = (flag, message, rounds) => ({ flag, message, rounds });

  const movePalette = [['right', 'Mover derecha', 'motion'], ['left', 'Mover izquierda', 'motion'], ['up', 'Mover arriba', 'motion'], ['down', 'Mover abajo', 'motion'], ['say', 'Decir mensaje', 'message'], ['wait', 'Esperar', 'control']];
  const loopActions = [['step', 'Avanzar'], ['turn', 'Girar'], ['stamp', 'Dibujar figura'], ['collect', 'Recoger']];

  const games = {
    'g2-access-order': game('organized', 'Ordenaste dos procesos de trabajo en el computador.', [
      order('Ordena un ingreso de práctica sin escribir datos reales.', [['open', 'Abrir la página del colegio'], ['user', 'Escribir el usuario ficticio'], ['password', 'Escribir la clave ficticia'], ['enter', 'Pulsar Ingresar']], { art: 'keyboard' }),
      order('Ordena cómo terminar un dibujo y conservarlo.', [['review', 'Revisar el dibujo'], ['save', 'Pulsar Guardar'], ['folder', 'Elegir la carpeta de clase'], ['name', 'Confirmar el nombre del archivo']], { art: 'folder' }),
    ]),
    'g2-credential-check': game('decided', 'Reconociste usos seguros de credenciales ficticias.', [
      q('¿Cuál dato podemos usar en esta práctica?', 'keyboard', 'fiction', [['real', 'La contraseña real de casa'], ['fiction', 'La clave ficticia que entrega el profesor'], ['friend', 'La clave de un compañero']]),
      q('La página pide una clave que el profesor no anunció. ¿Qué hacemos?', 'window', 'ask', [['guess', 'Probar datos al azar'], ['ask', 'Detenernos y preguntar'], ['share', 'Pedir la clave de otra persona']]),
      q('Terminó el turno en un computador compartido.', 'monitor', 'close', [['leave', 'Dejar todo abierto'], ['close', 'Cerrar la sesión de práctica'], ['photo', 'Tomar una foto de la clave']]),
    ]),
    'g2-tool-match': game('classified', 'Relacionaste herramientas de dibujo con su función.', [
      match('Une cada herramienta con lo que hace.', [['brush', 'Pincel', 'draw', 'Traza líneas'], ['eraser', 'Borrador', 'erase', 'Quita una parte'], ['fill', 'Relleno', 'color', 'Colorea una zona'], ['undo', 'Deshacer', 'back', 'Revierte la última acción']], { art: 'paint' }),
    ]),
    'g2-drawing-plan': game('created', 'Planeaste y ejecutaste una producción digital breve.', [
      order('Prepara un afiche digital sencillo.', [['idea', 'Elegir una idea'], ['shapes', 'Dibujar formas grandes'], ['color', 'Agregar colores'], ['title', 'Escribir un título'], ['review', 'Revisar antes de guardar']], { art: 'paint' }),
      program('Construye la secuencia para corregir una línea y guardar.', 'folder', ['undo', 'draw', 'save'], [['draw', 'Dibujar', 'action'], ['undo', 'Deshacer', 'control'], ['save', 'Guardar', 'event'], ['close', 'Cerrar', 'event']]),
    ]),
    'g2-folder-sort': game('organized', 'Clasificaste archivos según su propósito.', [
      sort('Lleva cada archivo a su carpeta.', [['art', 'Dibujos'], ['text', 'Textos'], ['photo', 'Imágenes']], [['sun', 'paisaje.png', 'photo', 'monitor'], ['story', 'cuento.txt', 'text', 'window'], ['poster', 'afiche.png', 'art', 'paint'], ['notes', 'ideas.txt', 'text', 'keyboard'], ['owl', 'lechuza.png', 'photo', 'folder']]),
      sort('Separa trabajos terminados de borradores.', [['draft', 'Borradores'], ['done', 'Terminados']], [['sketch', 'boceto-ave', 'draft', 'paint'], ['final', 'afiche-final', 'done', 'folder'], ['try', 'prueba-colores', 'draft', 'paint'], ['story', 'cuento-revisado', 'done', 'window']]),
    ]),
    'g2-file-route': game('organized', 'Recuperaste y renombraste archivos siguiendo una ruta.', [
      order('Encuentra el trabajo guardado ayer.', [['files', 'Abrir Archivos'], ['class', 'Entrar a la carpeta Segundo'], ['art', 'Abrir Dibujos'], ['file', 'Elegir paisaje.png']], { art: 'folder' }),
      order('Crea una copia con un nombre más claro.', [['open', 'Abrir el archivo'], ['saveas', 'Elegir Guardar como'], ['rename', 'Escribir paisaje-final'], ['confirm', 'Confirmar la carpeta']], { art: 'window' }),
    ]),

    'g2-external-match': game('classified', 'Relacionaste componentes externos y funciones.', [
      match('Une cada componente externo con su función principal.', [['monitor', 'Monitor', 'show', 'Muestra imágenes'], ['keyboard', 'Teclado', 'write', 'Introduce texto'], ['mouse', 'Mouse', 'point', 'Controla el puntero'], ['tower', 'Torre', 'connect', 'Reúne componentes y conexiones']], { art: 'monitor' }),
    ]),
    'g2-port-choice': game('classified', 'Elegiste conexiones según el periférico.', [
      q('Necesitamos conectar el teclado por cable.', 'tower', 'usb', [['audio', 'Puerto de audio'], ['usb', 'Puerto USB'], ['network', 'Puerto de red']]),
      q('Queremos escuchar con audífonos.', 'tower', 'audio', [['video', 'Salida de video'], ['audio', 'Conector de audio'], ['usb', 'Puerto USB']]),
      q('El monitor necesita recibir imagen.', 'monitor', 'video', [['video', 'Conexión de video'], ['network', 'Puerto de red'], ['audio', 'Micrófono']]),
    ]),
    'g2-internal-match': game('classified', 'Relacionaste componentes internos y responsabilidades.', [
      match('Une la pieza interna con su trabajo.', [['cpu', 'Procesador', 'decide', 'Procesa instrucciones'], ['ram', 'Memoria RAM', 'temporary', 'Mantiene datos mientras trabajamos'], ['drive', 'Almacenamiento', 'keep', 'Conserva archivos'], ['motherboard', 'Tarjeta principal', 'join', 'Conecta las piezas']], { art: 'motherboard' }),
    ]),
    'g2-build-computer': game('organized', 'Construiste una ruta coherente para procesar y guardar.', [
      order('Sigue el recorrido de una letra que escribimos.', [['keyboard', 'El teclado recibe la pulsación'], ['motherboard', 'La señal viaja por la tarjeta'], ['cpu', 'El procesador interpreta'], ['monitor', 'El monitor muestra la letra']], { art: 'cpu' }),
      order('Sigue el recorrido al guardar un dibujo.', [['paint', 'El programa prepara el archivo'], ['cpu', 'El procesador organiza la tarea'], ['drive', 'El almacenamiento conserva los datos'], ['folder', 'La carpeta permite encontrarlo']], { art: 'drive' }),
    ]),
    'g2-hardware-software': game('classified', 'Diferenciaste objetos físicos, programas y servicios.', [
      sort('Clasifica cada ejemplo.', [['hardware', 'Hardware'], ['software', 'Software']], [['mouse', 'Mouse', 'hardware', 'mouse'], ['paint', 'Programa de dibujo', 'software', 'paint'], ['ram', 'Memoria RAM', 'hardware', 'ram'], ['browser', 'Navegador', 'software', 'window'], ['monitor', 'Monitor', 'hardware', 'monitor'], ['folderapp', 'Explorador de archivos', 'software', 'folder']]),
    ]),
    'g2-ai-decisions': game('decided', 'Reconociste posibilidades y límites de una herramienta de IA.', [
      q('Una IA propone una respuesta para la tarea.', 'ai', 'review', [['copy', 'Copiarla sin leer'], ['review', 'Revisarla con el profesor'], ['secret', 'Entregarle datos personales']]),
      q('¿Cuál tarea puede apoyar una IA, pero necesita revisión humana?', 'ai', 'ideas', [['ideas', 'Proponer ideas para un cuento'], ['feel', 'Saber exactamente cómo se siente una persona'], ['truth', 'Garantizar que todo es verdadero']]),
      q('La respuesta de la IA contradice el libro de clase.', 'ai', 'compare', [['believe', 'Creerle siempre'], ['compare', 'Comparar fuentes y preguntar'], ['hide', 'Ocultar la diferencia']]),
    ]),

    'g2-event-match': game('classified', 'Relacionaste eventos con las acciones que inician.', [
      match('Une cada evento con una acción posible.', [['flag', 'Al pulsar bandera', 'start', 'Comenzar recorrido'], ['bell', 'Al sonar campana', 'wave', 'Saludar'], ['button', 'Al pulsar botón', 'light', 'Encender luz'], ['message', 'Al recibir mensaje', 'answer', 'Responder']], { art: 'flag' }),
    ]),
    'g2-event-predict': game('tested', 'Predijiste qué acción responde a cada evento.', [
      q('Programa: “al pulsar bandera → avanzar”. Pulsamos la campana.', 'robot', 'nothing', [['advance', 'El robot avanza'], ['nothing', 'No ocurre esa acción'], ['repeat', 'Avanza dos veces']]),
      q('Programa: “al pulsar botón → decir Hola”. Pulsamos el botón.', 'button', 'hello', [['stop', 'Se detiene'], ['hello', 'Dice Hola'], ['bell', 'Suena la campana']]),
      q('Dos programas esperan eventos diferentes. ¿Qué ocurre primero?', 'flag', 'selected', [['both', 'Siempre se ejecutan ambos'], ['selected', 'Solo responde el evento activado'], ['random', 'Se elige al azar']]),
    ]),
    'g2-event-program': game('programmed', 'Construiste programas que comienzan con un evento.', [
      program('Haz que el robot avance al pulsar la bandera.', 'robot', ['flag', 'right', 'right'], [['flag', 'Al pulsar bandera', 'event'], ...movePalette]),
      program('Haz que el personaje salude cuando suene la campana.', 'bell', ['bell', 'say', 'wait'], [['bell', 'Al sonar campana', 'event'], ...movePalette]),
      program('Haz que gire al pulsar el botón.', 'button', ['button', 'left', 'say'], [['button', 'Al pulsar botón', 'event'], ...movePalette]),
    ]),
    'g2-multiple-events': game('classified', 'Separaste programas según el evento que los activa.', [
      sort('Lleva cada acción al evento que debe iniciarla.', [['flag', 'Bandera verde'], ['button', 'Botón rojo'], ['bell', 'Campana']], [['walk', 'Comenzar recorrido', 'flag', 'robot'], ['open', 'Abrir puerta', 'button', 'gate'], ['greet', 'Saludar al grupo', 'bell', 'bell'], ['reset', 'Volver al inicio', 'flag', 'flag'], ['light', 'Encender indicador', 'button', 'button']]),
    ]),
    'g2-event-trace': game('tested', 'Seguiste una traza desde el evento hasta el resultado.', [
      order('Sigue la ejecución del programa.', [['event', 'Se pulsa la bandera'], ['read', 'El programa reconoce el evento'], ['move', 'Ejecuta mover derecha'], ['say', 'Ejecuta decir Listo']], { art: 'flag' }),
      order('Sigue dos personajes coordinados.', [['button', 'Se pulsa el botón'], ['robot', 'El robot envía mensaje'], ['receive', 'La abeja recibe el mensaje'], ['fly', 'La abeja vuela a la flor']], { art: 'bee' }),
    ]),
    'g2-event-repair': game('programmed', 'Reparaste programas conservando evento y orden.', [
      program('El robot debe moverse al pulsar bandera. Repara el primer bloque.', 'robot', ['flag', 'right', 'say'], [['bell', 'Al sonar campana', 'event'], ['flag', 'Al pulsar bandera', 'event'], ...movePalette]),
      program('La abeja debe responder al mensaje y acercarse.', 'bee', ['message', 'left', 'say'], [['message', 'Al recibir mensaje', 'event'], ['button', 'Al pulsar botón', 'event'], ...movePalette]),
    ]),

    'g2-loop-equivalence': game('programmed', 'Comparaste secuencias y bucles equivalentes.', [
      q('¿Qué bucle reemplaza: avanzar, avanzar, avanzar, avanzar?', 'robot', 'four', [['three', 'Repetir 3 · avanzar'], ['four', 'Repetir 4 · avanzar'], ['turn', 'Repetir 4 · girar']]),
      q('¿Qué lista produce “Repetir 3 · girar”?', 'rug', 'turn3', [['turn3', 'girar, girar, girar'], ['step3', 'avanzar, avanzar, avanzar'], ['turn2', 'girar, girar']]),
      q('¿Cuándo NO conviene usar un solo bucle?', 'gate', 'mixed', [['same', 'Cuando la misma acción aparece cinco veces'], ['mixed', 'Cuando cambia la acción en cada paso'], ['long', 'Cuando la lista es larga']]),
    ]),
    'g2-loop-count': game('programmed', 'Ajustaste cantidades de repetición.', [
      nested('Haz que el robot avance seis casillas.', 'robot', 1, 6, 'step', loopActions),
      nested('Haz sonar la campana cuatro veces.', 'bell', 1, 4, 'stamp', [['stamp', 'Hacer sonar'], ['step', 'Avanzar']]),
      nested('Recoge cinco objetos iguales.', 'basket', 1, 5, 'collect', loopActions),
    ]),
    'g2-loop-draw': game('created', 'Construiste dibujos usando repeticiones.', [
      nested('Dibuja un cuadrado: cuatro lados y un giro por lado.', 'rug', 4, 1, 'turn', [['turn', 'Dibujar lado y girar'], ['stamp', 'Poner un punto']]),
      nested('Estampa seis flores alrededor del borde.', 'flower2', 1, 6, 'stamp', loopActions),
      nested('Crea tres filas de cuatro puntos.', 'rug', 3, 4, 'stamp', loopActions),
    ]),
    'g2-loop-pattern': game('tested', 'Relacionaste bucles con patrones dibujados.', [
      q('Repetir 4 “dibujar lado y girar” produce…', 'rug', 'square', [['line', 'Una línea'], ['square', 'Un cuadrado'], ['dot', 'Un solo punto']]),
      q('Repetir 3 filas; dentro repetir 4 puntos produce…', 'rug', 'twelve', [['seven', '7 puntos'], ['twelve', '12 puntos'], ['three', '3 puntos']]),
      q('Si aumentamos el bucle interior de 4 a 5, cambia…', 'rug', 'columns', [['rows', 'La cantidad de filas'], ['columns', 'Los puntos por fila'], ['event', 'El evento de inicio']]),
    ]),
    'g2-loop-trace': game('tested', 'Seguiste ejecuciones con repeticiones.', [
      order('Traza “bandera → repetir 3 avanzar → decir listo”.', [['flag', 'Se activa la bandera'], ['one', 'Avance 1'], ['two', 'Avance 2'], ['three', 'Avance 3'], ['say', 'Dice Listo']], { art: 'robot' }),
      order('Traza dos vueltas de “avanzar y girar”.', [['a1', 'Avanzar · vuelta 1'], ['g1', 'Girar · vuelta 1'], ['a2', 'Avanzar · vuelta 2'], ['g2', 'Girar · vuelta 2']], { art: 'rug' }),
    ]),
    'g2-loop-repair': game('programmed', 'Corregiste acciones y cantidades de bucles.', [
      nested('La meta está a cinco pasos; el programa usa cuatro.', 'robot', 1, 5, 'step', loopActions),
      nested('El patrón necesita cuatro giros; el programa estampa puntos.', 'rug', 1, 4, 'turn', loopActions),
      nested('Son tres filas con dos figuras por fila.', 'rug', 3, 2, 'stamp', loopActions),
    ]),

    'g2-pattern-unit': game('classified', 'Identificaste unidades que se repiten.', [
      q('Patrón: hoja, flor, hoja, flor… ¿cuál es la unidad?', 'flower2', 'two', [['one', 'hoja'], ['two', 'hoja + flor'], ['four', 'hoja + flor + hoja + flor']]),
      q('Patrón: rojo, rojo, azul, rojo, rojo, azul…', 'rug', 'rrb', [['rb', 'rojo + azul'], ['rrb', 'rojo + rojo + azul'], ['rr', 'rojo + rojo']]),
      q('Una unidad tiene tres acciones y se repite cuatro veces. ¿Cuántas acciones?', 'robot', 'twelve', [['seven', '7'], ['twelve', '12'], ['four', '4']]),
    ]),
    'g2-nested-read': game('tested', 'Leíste repeticiones externas e internas.', [
      nested('Tres grupos; en cada grupo, dos avances.', 'capybara', 3, 2, 'step', loopActions),
      nested('Cuatro lados; en cada lado, tres estampas.', 'rug', 4, 3, 'stamp', loopActions),
      nested('Dos canastas; en cada una, cinco objetos.', 'basket', 2, 5, 'collect', loopActions),
    ]),
    'g2-nested-build': game('programmed', 'Construiste bucles con dos niveles.', [
      nested('Construye 3 filas de 4 pasos.', 'robot', 3, 4, 'step', loopActions),
      nested('Construye 4 grupos de 2 giros.', 'rug', 4, 2, 'turn', loopActions),
      nested('Construye 2 canastas con 3 recolecciones.', 'basket', 2, 3, 'collect', loopActions),
    ]),
    'g2-nested-draw': game('created', 'Representaste patrones bidimensionales.', [
      nested('Tapiz: 3 franjas con 4 figuras por franja.', 'rug', 3, 4, 'stamp', loopActions),
      nested('Jardín: 2 filas de 5 flores.', 'flower2', 2, 5, 'stamp', loopActions),
      nested('Sendero: 4 tramos de 2 pasos.', 'capybara', 4, 2, 'step', loopActions),
    ]),
    'g2-nested-predict': game('tested', 'Predijiste el efecto de cambiar cada nivel.', [
      q('En 3 filas de 4 figuras cambiamos el bucle exterior a 5.', 'rug', 'rows', [['rows', 'Ahora hay 5 filas'], ['figures', 'Hay 5 figuras por fila'], ['none', 'Nada cambia']]),
      q('En 2 canastas de 3 objetos cambiamos el interior a 4.', 'basket', 'each', [['baskets', 'Ahora hay 4 canastas'], ['each', 'Cada canasta recibe 4'], ['event', 'Cambia el evento']]),
      q('¿Cuántas acciones produce exterior 4 e interior 3?', 'robot', 'twelve', [['seven', '7'], ['twelve', '12'], ['four', '4']]),
    ]),
    'g2-nested-repair': game('programmed', 'Reparaste el nivel exacto del bucle.', [
      nested('Se necesitan 3 filas de 5 figuras.', 'rug', 3, 5, 'stamp', loopActions),
      nested('Se necesitan 2 grupos de 4 pasos.', 'capybara', 2, 4, 'step', loopActions),
      nested('Se necesitan 4 canastas de 2 objetos.', 'basket', 4, 2, 'collect', loopActions),
    ]),

    'g2-condition-sort': game('classified', 'Diferenciaste condiciones verdaderas y falsas.', [
      sort('Con la puerta cerrada, clasifica las frases.', [['true', 'Se cumple'], ['false', 'No se cumple']], [['closed', 'La puerta está cerrada', 'true', 'gate'], ['open', 'La puerta está abierta', 'false', 'gate'], ['sensor', 'El sensor detecta cierre', 'true', 'button'], ['basket', 'La canasta está llena', 'false', 'basket']]),
      sort('Con una flor amarilla, clasifica las condiciones.', [['true', 'Se cumple'], ['false', 'No se cumple']], [['yellow', 'La flor es amarilla', 'true', 'flower2'], ['blue', 'La flor es azul', 'false', 'flower2'], ['plant', 'Es una planta', 'true', 'flower2'], ['fruit', 'Es una fruta', 'false', 'banana']]),
    ]),
    'g2-if-predict': game('tested', 'Predijiste decisiones de un programa.', [
      q('Si la puerta está cerrada, encender luz. La puerta está cerrada.', 'gate', 'light', [['light', 'La luz se enciende'], ['nothing', 'No hace nada'], ['open', 'La puerta se abre sola']]),
      q('Si hay flor, la abeja avanza. No hay flor.', 'bee', 'wait', [['advance', 'La abeja avanza'], ['wait', 'No ejecuta esa acción'], ['banana', 'Busca una banana']]),
      q('Si la canasta está llena, decir Listo. Está a la mitad.', 'basket', 'wait', [['say', 'Dice Listo'], ['wait', 'La condición no activa la frase'], ['empty', 'Vacía la canasta']]),
    ]),
    'g2-sensor-match': game('classified', 'Relacionaste sensores, estados y respuestas.', [
      match('Une cada señal con una respuesta útil.', [['closed', 'Puerta cerrada', 'green', 'Encender indicador'], ['crop', 'Canasta llena', 'ready', 'Avisar que está lista'], ['button', 'Botón pulsado', 'open', 'Abrir compuerta'], ['flower', 'Flor detectada', 'bee', 'Acercar abeja']], { art: 'gate' }),
    ]),
    'g2-condition-cases': game('tested', 'Probaste una condición con casos opuestos.', [
      q('Probamos “si hay obstáculo, girar” con una roca delante.', 'robot', 'turn', [['turn', 'Gira'], ['step', 'Avanza sobre la roca'], ['stop', 'Borra el programa']]),
      q('Probamos el mismo programa sin roca.', 'robot', 'continue', [['turn', 'Gira de todos modos'], ['continue', 'No ejecuta el giro condicional'], ['error', 'Siempre da error']]),
      q('¿Por qué probamos ambos casos?', 'button', 'both', [['pretty', 'Para que se vea bonito'], ['both', 'Para comprobar cuando se cumple y cuando no'], ['fast', 'Para terminar más rápido']]),
    ]),
    'g2-condition-program': game('programmed', 'Construiste reglas con condición y acción.', [
      design('Programa la puerta del huerto.', 'gate', [{ id: 'condition', label: 'SI…', options: [['closed', 'está cerrada'], ['open', 'está abierta']], answer: 'closed' }, { id: 'action', label: 'ENTONCES…', options: [['light', 'encender indicador'], ['hide', 'ocultar la puerta']], answer: 'light' }]),
      design('Programa la abeja.', 'bee', [{ id: 'condition', label: 'SI…', options: [['flower', 'detecta una flor'], ['banana', 'detecta banana']], answer: 'flower' }, { id: 'action', label: 'ENTONCES…', options: [['approach', 'acercarse'], ['leave', 'alejarse']], answer: 'approach' }]),
      design('Programa la cosecha.', 'basket', [{ id: 'condition', label: 'SI…', options: [['full', 'la canasta está llena'], ['empty', 'está vacía']], answer: 'full' }, { id: 'action', label: 'ENTONCES…', options: [['ready', 'avisar lista'], ['add', 'seguir agregando']], answer: 'ready' }]),
    ]),
    'g2-condition-debug': game('programmed', 'Corregiste condiciones o respuestas equivocadas.', [
      design('La luz debe encenderse al cerrar la puerta.', 'gate', [{ id: 'condition', label: 'SI…', options: [['closed', 'puerta cerrada'], ['open', 'puerta abierta']], answer: 'closed' }, { id: 'action', label: 'ENTONCES…', options: [['light', 'encender luz'], ['off', 'apagar luz']], answer: 'light' }]),
      design('La abeja debe detenerse si no encuentra flor.', 'bee', [{ id: 'condition', label: 'SI…', options: [['none', 'no hay flor'], ['flower', 'hay flor']], answer: 'none' }, { id: 'action', label: 'ENTONCES…', options: [['wait', 'esperar'], ['fly', 'seguir volando']], answer: 'wait' }]),
    ]),

    'g2-scene-place': game('created', 'Configuraste escenas y personajes con intención.', [
      design('Prepara una escena de llegada a la escuela.', 'capybara', [{ id: 'backdrop', label: 'Fondo', options: [['school', 'Escuela'], ['space', 'Espacio']], answer: 'school' }, { id: 'character', label: 'Personaje', options: [['capybara', 'Explorador'], ['banana', 'Banana']], answer: 'capybara' }, { id: 'start', label: 'Inicio', options: [['flag', 'Bandera verde'], ['none', 'Sin evento']], answer: 'flag' }]),
      design('Prepara una escena de polinización.', 'bee', [{ id: 'backdrop', label: 'Fondo', options: [['garden', 'Jardín'], ['desk', 'Escritorio']], answer: 'garden' }, { id: 'character', label: 'Personaje', options: [['bee', 'Abeja'], ['robot', 'Robot']], answer: 'bee' }, { id: 'goal', label: 'Meta', options: [['flower', 'Llegar a la flor'], ['hide', 'Ocultarse']], answer: 'flower' }]),
    ]),
    'g2-character-route': game('programmed', 'Programaste movimientos desde un estado inicial.', [
      program('El explorador avanza y saluda.', 'capybara', ['flag', 'right', 'right', 'say'], [['flag', 'Al pulsar bandera', 'event'], ...movePalette]),
      program('La abeja sube, avanza y dice Llegué.', 'bee', ['flag', 'up', 'right', 'say'], [['flag', 'Al pulsar bandera', 'event'], ...movePalette]),
      program('El robot gira, espera y responde.', 'robot', ['button', 'left', 'wait', 'say'], [['button', 'Al pulsar botón', 'event'], ...movePalette]),
    ]),
    'g2-message-chain': game('programmed', 'Ordenaste mensajes entre personajes.', [
      order('Coordina un saludo entre dos personajes.', [['flag', 'Bandera inicia al explorador'], ['send', 'Explorador envía “hola”'], ['receive', 'Abeja recibe “hola”'], ['answer', 'Abeja responde']], { art: 'capybara' }),
      order('Coordina la apertura de una puerta.', [['button', 'Robot detecta botón'], ['message', 'Envía “abrir”'], ['gate', 'Puerta recibe “abrir”'], ['open', 'Puerta cambia de estado']], { art: 'gate' }),
    ]),
    'g2-sync-story': game('programmed', 'Construiste respuestas coordinadas por mensajes.', [
      program('Al recibir “flor”, la abeja se acerca y saluda.', 'bee', ['message', 'right', 'say'], [['message', 'Al recibir mensaje', 'event'], ...movePalette]),
      program('Al recibir “abrir”, la puerta espera y cambia.', 'gate', ['message', 'wait', 'right'], [['message', 'Al recibir mensaje', 'event'], ...movePalette]),
    ]),
    'g2-game-rules': game('classified', 'Relacionaste reglas, eventos y resultados.', [
      match('Une cada regla del juego con su bloque.', [['start', 'Comenzar con bandera', 'event', 'Evento de inicio'], ['goal', 'Llegar a la flor', 'move', 'Movimiento'], ['reply', 'Responder al mensaje', 'message', 'Recepción'], ['reset', 'Volver a la posición inicial', 'state', 'Reinicio']], { art: 'flag' }),
    ]),
    'g2-project-builder': game('created', 'Diseñaste proyectos con meta y prueba.', [
      design('Crea el plan de un juego de recolección.', 'basket', [{ id: 'character', label: 'Personaje', options: [['capybara', 'Explorador'], ['folder', 'Carpeta']], answer: 'capybara' }, { id: 'goal', label: 'Meta', options: [['collect', 'Recoger 3 objetos'], ['none', 'No tener meta']], answer: 'collect' }, { id: 'test', label: 'Prueba', options: [['three', 'Comprobar que recoge 3'], ['look', 'Mirar solo el color']], answer: 'three' }]),
      design('Crea el plan de una historia con mensaje.', 'bee', [{ id: 'start', label: 'Inicio', options: [['flag', 'Bandera verde'], ['random', 'Al azar']], answer: 'flag' }, { id: 'message', label: 'Coordinación', options: [['send', 'Enviar y recibir mensaje'], ['same', 'Todos a la vez sin evento']], answer: 'send' }, { id: 'test', label: 'Prueba', options: [['twice', 'Ejecutar dos veces desde inicio'], ['never', 'No ejecutar']], answer: 'twice' }]),
    ]),

    'g2-known-unknown': game('decided', 'Diferenciaste identidad conocida y perfil desconocido.', [
      q('Reconoces el nombre de un compañero, pero el perfil nuevo te escribe.', 'capybara', 'verify', [['trust', 'Confiar solo por el nombre'], ['verify', 'Verificar en persona o con el profesor'], ['share', 'Enviar una foto para comprobar']]),
      q('Una cuenta sin nombre pide entrar al grupo de clase.', 'window', 'ask', [['accept', 'Aceptar rápido'], ['ask', 'Preguntar al profesor'], ['chat', 'Interrogarla a solas']]),
      q('Un amigo conocido escribe desde una cuenta diferente.', 'keyboard', 'other', [['believe', 'Creer automáticamente'], ['other', 'Confirmar por otro medio acompañado'], ['password', 'Pedirle su contraseña']]),
    ]),
    'g2-profile-clues': game('decided', 'Elegiste pistas útiles sin tratar una sola como garantía.', [
      evidence('Selecciona todas las pistas que ayudan a verificar el perfil.', 0, [['teacher', 'El profesor confirma la cuenta', true], ['photo', 'Tiene una foto bonita', false], ['person', 'El compañero lo confirma en persona', true], ['followers', 'Tiene muchos seguidores', false]]),
      evidence('¿Qué pistas requieren detenerse y preguntar?', 0, [['new', 'Cuenta recién creada', true], ['pressure', 'Pide responder en secreto', true], ['known', 'Está en la lista entregada por el profesor', false], ['gift', 'Promete un premio', true]]),
    ]),
    'g2-pressure-signs': game('decided', 'Reconociste señales de presión y engaño.', [
      evidence('Marca las señales de alerta del mensaje ficticio.', 1, [['hurry', '“Hazlo ahora”', true], ['secret', '“No le cuentes a nadie”', true], ['data', 'Pide un dato personal', true], ['teacher', 'Invita a preguntar al profesor', false]]),
      evidence('Marca las señales que NO demuestran confianza.', 1, [['prize', 'Promete un premio', true], ['logo', 'Usa una imagen conocida', true], ['adult', 'El profesor confirma la actividad', false], ['link', 'Envía un enlace inesperado', true]]),
    ]),
    'g2-message-evidence': game('decided', 'Comparaste mensajes usando evidencia.', [
      q('El mensaje pide un teléfono para entregar un premio y pone límite de tiempo.', null, 'unsafe', [['safe', 'Seguro porque ofrece un premio'], ['unsafe', 'Sospechoso por presión y datos'], ['answer', 'Hay que responder para saber'] ], { scene: 1 }),
      q('El profesor anunció una actividad y muestra el mismo enlace en el tablero.', null, 'check', [['check', 'Podemos verificar con el profesor presente'], ['secret', 'Debemos ocultarlo'], ['forward', 'Hay que reenviarlo a desconocidos']], { scene: 2 }),
      q('Una cuenta conocida cambia de tono y pide guardar un secreto.', null, 'pause', [['continue', 'Seguir porque el nombre es conocido'], ['pause', 'Pausar y verificar con un adulto'], ['send', 'Enviar información falsa'] ], { scene: 0 }),
    ]),
    'g2-safety-order': game('decided', 'Aplicaste un plan de autocuidado.', [
      order('Ordena qué hacer ante un mensaje sospechoso.', [['pause', 'Detenerse y no responder'], ['close', 'Cerrar o apartarse'], ['tell', 'Contar a un adulto de confianza'], ['verify', 'Verificar acompañado']], { scene: 3 }),
      order('Ordena cómo revisar un perfil desconocido.', [['notice', 'Observar las señales'], ['avoid', 'No enviar datos'], ['ask', 'Pedir ayuda'], ['confirm', 'Confirmar por otro medio']], { scene: 0 }),
    ]),
    'g2-trusted-response': game('decided', 'Elegiste respuestas que protegen y buscan ayuda.', [
      q('Un mensaje presiona para responder ya.', null, 'tell', [['reply', 'Responder para que pare'], ['tell', 'No responder y mostrarlo al profesor'], ['delete', 'Ocultarlo sin contar']], { scene: 1 }),
      q('La primera persona adulta está ocupada.', null, 'another', [['alone', 'Resolverlo solo'], ['another', 'Buscar otra persona de confianza'], ['stranger', 'Pedir ayuda al perfil desconocido']], { scene: 3 }),
      q('Un compañero recibió el mensaje sospechoso.', null, 'support', [['blame', 'Culparlo por abrirlo'], ['support', 'Acompañarlo a pedir ayuda'], ['share', 'Reenviar el mensaje al grupo']], { scene: 3 }),
    ]),
  };

  const finals = {
    entorno: [['Ingreso seguro', 'g2-access-order'], ['Producción digital', 'g2-drawing-plan'], ['Organización de archivos', 'g2-folder-sort'], ['Recuperar un trabajo', 'g2-file-route']],
    componentes: [['Componentes externos', 'g2-external-match'], ['Componentes internos', 'g2-internal-match'], ['Hardware y software', 'g2-hardware-software'], ['Uso responsable de IA', 'g2-ai-decisions']],
    eventos: [['Evento y respuesta', 'g2-event-match'], ['Predicción', 'g2-event-predict'], ['Programa con evento', 'g2-event-program'], ['Traza y reparación', 'g2-event-repair']],
    bucles: [['Equivalencia', 'g2-loop-equivalence'], ['Cantidad', 'g2-loop-count'], ['Dibujo repetido', 'g2-loop-draw'], ['Reparación', 'g2-loop-repair']],
    anidados: [['Unidad del patrón', 'g2-pattern-unit'], ['Leer dos niveles', 'g2-nested-read'], ['Construir anidamiento', 'g2-nested-build'], ['Reparar niveles', 'g2-nested-repair']],
    condicionales: [['Verdadero o falso', 'g2-condition-sort'], ['Predecir decisiones', 'g2-if-predict'], ['Programar regla', 'g2-condition-program'], ['Depurar regla', 'g2-condition-debug']],
    historias: [['Preparar escena', 'g2-scene-place'], ['Mover personaje', 'g2-character-route'], ['Coordinar mensajes', 'g2-sync-story'], ['Diseñar proyecto', 'g2-project-builder']],
    confianza: [['Verificar identidad', 'g2-known-unknown'], ['Reunir pistas', 'g2-profile-clues'], ['Reconocer presión', 'g2-pressure-signs'], ['Actuar con ayuda', 'g2-trusted-response']],
  };

  const builtInEvidence = {
    'explorer-password-game': state => ({ checked: !!state.looked }),
    'explorer-login-game': state => ({ loggedIn: state.loggedIn === true || (state.complete && state.user === 'LECHUZA' && state.password === 'SOL7') }),
    'desktop-launch': state => ({ opened: (state.round || 0) >= 2 }),
    'desktop-paint': state => ({ drawn: !!state.lab?.project?.strokes?.length }),
    'desktop-project': state => ({ recovered: !!state.lab?.project?.recovered }),
  };
  function practiceEvidence(id, state) {
    const game = games[id];
    if (game) return { completed: !!state.complete, solved: state.solved || 0, [game.flag]: !!state[game.flag] };
    return { completed: !!state.complete, ...builtInEvidence[id](state) };
  }
  function requiredEvidence(id) {
    const game = games[id];
    if (game) return { completed: true, solved: game.rounds.length, [game.flag]: true };
    const evidence = builtInEvidence[id]?.({});
    if (!evidence) throw Error(`Falta evidencia para ${id}`);
    return { completed: true, ...Object.fromEntries(Object.keys(evidence).map(key => [key, true])) };
  }
  function registerGradeActivities(lessons, year, grade, revision, { prefix = 'INF', subject, addedGames = [] } = {}) {
    const contract = { activities: {}, rules: {} };
    for (const { meta, parts } of Object.values(lessons || {})) {
      const { slug, number, title } = meta;
      const challenges = part => {
        const reused = new Set(part.steps.map(step => step.resumeProgram).filter(Boolean));
        return part.steps.filter(step => step.game && !step.optional && !reused.has(step.id));
      };
      function register(part, steps, versionNumber, latest) {
        const id = part ? `${slug}-${part.id}` : slug;
        const version = `${prefix}-${year}-C${number}-${part?.id || 'final'}-v${versionNumber}`;
        const activityTitle = part ? `Actividad: ${part.title}` : `Actividad final: ${title}`;
        const games = steps.map(step => step.game);
        const stationPrefix = part?.id || meta.stationPrefix || slug;
        const stations = steps.map((step, index) => ({ id: `${stationPrefix}-${index + 1}`, title: step.title }));
        window.ClassFinalActivities[version] = {
          lesson: id, games, requiresSecondGrade: true,
          requiresDesktop: games.some(game => game.startsWith('desktop-')),
          ...(part && { parentLesson: slug, part: part.id }),
          stations: stations.map(station => station.id),
          preview: { title: activityTitle, challenges: stations.map(station => station.title) },
          evidence: (index, state) => practiceEvidence(games[index], state),
        };
        if (latest) contract.activities[id] = {
          lesson: id, version, title, grade, activity_title: activityTitle, stations,
          ...(subject && { subject }),
          ...(part && { scope: 'part', parent_lesson: slug, part: part.id, part_title: part.title }),
        };
        contract.rules[version] = Object.fromEntries(stations.map((station, index) =>
          [station.id, requiredEvidence(games[index])]));
      }
      function publish(part, steps, previous) {
        const changed = steps.length !== previous.length || steps.some((step, index) => step !== previous[index]);
        register(part, previous, revision, !changed);
        if (changed) register(part, steps, revision + 1, true);
      }
      const oldChallenges = part => challenges(part).filter(step => !addedGames.includes(step.game));
      parts.forEach(part => publish(part, challenges(part), oldChallenges(part)));
      publish(null, parts.map(part => challenges(part).at(-1)), parts.map(part => oldChallenges(part).at(-1)));
    }
    return contract;
  }
  window.SecondGradeScenarios = { games, finals, practiceEvidence, requiredEvidence, registerGradeActivities };
})();
