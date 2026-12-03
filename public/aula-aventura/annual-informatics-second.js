'use strict';
(() => {
  const { add, lesson: L, sort: S, sequence: Q, decide: D } = window.Annual;

  add('informatica', 2, 9, 'informatica-segundo-cartel-digital', 'Diseño de un cartel digital',
    'Organiza título, imagen y mensaje. Construye una imagen con píxeles y aplica reglas para guardar y compartir.',
    'Hojas cuadriculadas, lápices de color, papel para títulos y un teclado compartido.', [
    L('partes-cartel', 'Un mensaje que se lee rápido', 'El mensaje', 'window',
      ['Un cartel ayuda al lector a encontrar una idea al primer vistazo. El título nombra el tema y el mensaje dice qué quieres comunicar.', 'Una imagen puede ilustrar la acción. Elige formas, palabras y colores que se entiendan al mirar desde lejos.'],
      ['Escriban un título sobre el cuidado del patio.', 'Dibujen un elemento que represente una acción.', 'Lean el cartel a distancia y hagan una mejora.'],
      'Distingue la función de título, dibujo y mensaje.', 'Reconoce qué elemento nombra, ilustra o explica.',
      S('Ordena las piezas del cartel', 'Agrupa las piezas según su función.', ['Título', 'Imagen', 'Mensaje'], ['Cuidemos el patio', 0], ['Dibujo de una caneca', 1], ['Pon cada residuo en su lugar', 2], ['Dibujo de una mano recogiendo una hoja de papel', 1])),
    L('dibujo-pixeles', 'Dibujamos con píxeles', 'Píxeles', 'paint',
      ['Una imagen digital puede formarse con muchos cuadrados pequeños de color que llamamos píxeles.', 'En una cuadrícula, cada casilla se puede cambiar por separado. Las filas van de lado a lado y las columnas van de arriba abajo.'],
      ['Dibujen una cuadrícula de cinco por cinco.', 'Coloreen un ícono de flecha con pocas casillas.', 'Intercambien el patrón y reprodúzcanlo celda por celda.'],
      'Colorea solo las celdas que necesita tu símbolo.', 'Reproduce un patrón de cinco filas y cinco columnas.',
      { type: 'annual-pixels', title: 'Pinta una flecha por píxeles', instruction: 'Selecciona color o borrador y copia la flecha del modelo. Comprueba si coinciden todas las casillas.',
        model: ['..g..', '.ggg.', 'ggggg', '..g..', '..g..'] }),
    L('cartel-contraste', 'Contraste y tamaño', 'Legibilidad', 'monitor',
      ['El contraste es la diferencia que hace visible un elemento frente a su fondo. Un texto oscuro sobre un fondo claro suele distinguirse bien.', 'Un mensaje corto y de buen tamaño ayuda a leer. Para probar un cartel de clase, míralo desde la parte de atrás del salón.'],
      ['Escriban el mismo texto en dos tamaños.', 'Pruébenlo sobre un fondo claro y otro saturado de dibujos.', 'Pidan a otra pareja que lea el cartel desde lejos y anoten su respuesta.'],
      'Elige la versión que deja leer el mensaje desde lejos.', 'Justifica una elección con contraste y tamaño.',
      D('Mejora el cartel', 'El curso debe leer el cartel desde el fondo. ¿Qué diseño ayuda?', 0, ['Letras oscuras grandes sobre fondo claro liso', 'El contraste y el tamaño hacen más fácil la lectura.'], ['Texto amarillo pequeño sobre fondo blanco', 'Es difícil distinguir letras pequeñas con tan poco contraste.'], ['Texto encima de un dibujo lleno de detalles', 'Los detalles pueden competir con el mensaje.'])),
    L('cartel-archivo', 'Revisamos antes de compartir', 'Compartir', 'folder',
      ['Pon al archivo un nombre reconocible y comprueba que es la versión final. Un título preciso ayuda a encontrarlo más tarde.', 'Pide permiso antes de mostrar datos o imágenes de otras personas. Para este cartel basta usar dibujos de objetos.'],
      ['Elijan un nombre que explique el contenido sin usar datos personales.', 'Dibujen una carpeta y pongan allí su versión final.', 'Pidan a otra pareja que lo encuentre y explique qué revisó.'],
      'Ordena el proceso para entregar el archivo correcto.', 'Señala nombre, revisión y destinatario acordado.',
      Q('Entrega el cartel paso a paso', 'Ordena desde terminar el dibujo hasta compartir la versión correcta.', 'Revisa que el mensaje se pueda leer', 'Guarda con un nombre claro', 'Vuelve a abrir la versión guardada', 'Comparte con el docente')),
  ]);
})();
