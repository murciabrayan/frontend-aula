'use strict';
(() => {
  const { add, lesson: L, sort: S, sequence: Q, decide: D, map: M, lab: T, code: C } = window.Annual;

  add('robotica', 1, 4, 'robotica-primero-palancas', 'Palancas y puentes levadizos',
    'Encuentra el punto de apoyo, compara dónde empujar y construye un puente de cartón que se levanta.',
    'Tira de cartón rígido sin bordes puntiagudos, soporte triangular de cartón, cinta y cuatro fichas grandes.', [
    L('palanca-partes', 'La palanca y sus tres partes', 'Partes', 'annual-lever',
      ['Una palanca es una pieza que gira alrededor de un punto de apoyo. Puedes empujar un lado para mover el otro.', 'La carga es lo que quieres levantar. El esfuerzo es donde tú empujas o tiras.'],
      ['Dibujen una palanca de balancín.', 'Pongan una ficha como carga en un extremo y marquen dónde empujarían.', 'Señalen el apoyo entre los extremos y observen qué lado sube.'],
      'Marca apoyo, carga y lugar de empuje en el dibujo.', 'Ubica las tres partes y señala qué lado sube cuando se empuja.',
      M('Coloca los nombres del balancín', 'Imagina una carga en el extremo derecho del balancín. Ubica el punto de apoyo y los dos extremos.', 'annual-lever',
        ['Lugar de empuje', 'Extremo izquierdo de la barra', 16, 54], ['Punto de apoyo', 'Eje de giro sobre el triángulo', 54, 48],
        ['Carga', 'Extremo derecho de la barra', 85, 37])),
    L('palanca-distancia', 'Probamos dónde empujar', 'Distancia', 'compass',
      ['Con la misma carga y el mismo apoyo, empujar más lejos del apoyo puede facilitar levantarla.', 'Para comparar, deja la carga quieta y cambia solo el lugar donde empujas.'],
      ['Pongan una ficha grande cerca de un extremo.', 'Empujen suavemente en dos lugares del otro lado.', 'Marquen cuál lugar permitió levantar la ficha con más facilidad.'],
      'Identifica cuál prueba permitió mover la misma carga más fácilmente.', 'Mantiene la carga y el apoyo mientras cambia el lugar de empuje.',
      T('Prueba dos puntos de empuje', 'Compara la facilidad con la misma carga y elige la opción que requirió menos esfuerzo.', 'annual-lever',
        'Misma carga y mismo punto de apoyo', ['Empuje cerca del apoyo', 'Empuje lejos del apoyo'], [[82, 'Más esfuerzo'], [42, 'Menos esfuerzo']], 1)),
    L('puente-carton', 'Construimos un puente que gira', 'Puente', 'gate',
      ['Un puente levadizo se abre al girar. Una tira de cinta puede funcionar como bisagra para que el cartón se mueva por un borde.', 'La base debe quedar quieta mientras el puente se mueve. Probamos primero con una carga muy liviana.'],
      ['Doblen una tira de cartón como base y coloquen otra sobre una abertura pequeña.', 'Pongan cinta en un borde como bisagra y dejen el otro borde libre.', 'Levanten el extremo libre con la mano y prueben si vuelve a cerrar.'],
      'Ordena el montaje y comprueba que se abre y se cierra.', 'Identifica la bisagra y el extremo libre del puente.',
      Q('Monta el puente de cartón', 'Pon las tarjetas en orden, desde preparar la base hasta probar el movimiento.', 'Prepara una base estable', 'Pon una tira como puente', 'Pega solo un borde como bisagra', 'Levanta el extremo libre y ciérralo')),
    L('puente-mejora', 'Ajustamos el puente', 'Mejorar', 'magnifier',
      ['Si el puente falla, observa primero qué parte se movió. Podría desplazarse la base o trabarse la bisagra.', 'Cambia una sola cosa y repite la prueba con la misma carga para comparar.'],
      ['Con el puente cerrado, pongan una ficha en el centro y observen si se hunde. Retiren la ficha antes de abrirlo.', 'Elijan un problema que vieron en su prueba.', 'Mejoren una sola parte y prueben con la misma ficha.'],
      'Elige una reparación que corresponda al problema.', 'Describe lo que falló, cambia una parte y comprueba.',
      D('Elige un ajuste para la base', 'Al levantar el puente se levanta toda la base. ¿Qué ajustarías primero?', 0,
        ['Fijar la base al cartón de soporte', 'Una base firme permite que se mueva solo el puente.'], ['Poner una segunda carga encima', 'La carga extra no fija la base.'], ['Pegar los dos extremos del puente', 'El lado libre se necesita para que gire.'])),
  ]);
})();
