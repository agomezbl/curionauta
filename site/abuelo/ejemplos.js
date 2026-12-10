// Dos obras inventadas para el modo de prueba (?demo=1), las pruebas automáticas y el desarrollo del dibujo.
// No son datos reales de nadie.

export const EJEMPLOS = {
  vestidor: {
    ficha: {
      titulo: 'Vestidor en el dormitorio',
      estancia: 'Dormitorio de la fachada',
      objetivo: 'Separar un vestidor de 1,20 m al fondo del dormitorio con un tabique de pladur y puerta',
      estado_actual: 'Dormitorio de 3,80 × 3,20 m, ventana en la fachada, puerta de entrada en la pared del pasillo',
      lo_que_quiere: 'Tabique de pladur de lado a lado, a 2,60 m de la pared izquierda, con una puerta de 72,5 cm junto a la pared del pasillo',
      medidas: [
        { que: 'Largo del dormitorio', valor_cm: 380, segura: true },
        { que: 'Fondo del dormitorio', valor_cm: 320, segura: true },
        { que: 'Altura del techo', valor_cm: 250, segura: false },
      ],
      materiales: 'Pladur de 15 mm con perfilería de 48 mm y lana mineral',
      restricciones: 'Hacerlo en una semana como mucho',
      supuestos: ['Techo a 2,50 m (no lo ha medido)'],
    },
    plano: {
      titulo: 'Vestidor en el dormitorio',
      estancias: [
        { nombre: 'Dormitorio', puntos: [{ x: 6, y: 15 }, { x: 256.25, y: 15 }, { x: 256.25, y: 314 }, { x: 6, y: 314 }] },
        { nombre: 'Vestidor', puntos: [{ x: 263.75, y: 15 }, { x: 374, y: 15 }, { x: 374, y: 314 }, { x: 263.75, y: 314 }] },
      ],
      muros: [
        { id: 'm1', x1: 0, y1: 0, x2: 380, y2: 0, grosor: 30, tipo: 'existente', material: 'Fachada de ladrillo', posible_carga: true, medida_supuesta: false },
        { id: 'm2', x1: 380, y1: 0, x2: 380, y2: 320, grosor: 12, tipo: 'existente', material: 'Tabique de ladrillo', posible_carga: false, medida_supuesta: false },
        { id: 'm3', x1: 380, y1: 320, x2: 0, y2: 320, grosor: 12, tipo: 'existente', material: 'Tabique de ladrillo', posible_carga: false, medida_supuesta: false },
        { id: 'm4', x1: 0, y1: 320, x2: 0, y2: 0, grosor: 12, tipo: 'existente', material: 'Tabique de ladrillo', posible_carga: false, medida_supuesta: false },
        { id: 'm5', x1: 260, y1: 0, x2: 260, y2: 320, grosor: 7.5, tipo: 'nuevo', material: 'Pladur 15 mm + perfil 48 mm', posible_carga: false, medida_supuesta: false },
      ],
      huecos: [
        { muro_id: 'm1', tipo: 'ventana', desde: 60, ancho: 120, bisagra: 'ninguna', hacia: 'un_lado', nuevo: false },
        { muro_id: 'm3', tipo: 'puerta', desde: 150, ancho: 82, bisagra: 'fin', hacia: 'otro_lado', nuevo: false },
        { muro_id: 'm5', tipo: 'puerta', desde: 210, ancho: 82, bisagra: 'fin', hacia: 'otro_lado', nuevo: true },
      ],
      elementos: [
        { tipo: 'mueble', nombre: 'Cama 150', x: 20, y: 100, ancho: 150, fondo: 190, frente: 'abajo' },
        { tipo: 'mueble', nombre: 'Mesita', x: 175, y: 100, ancho: 45, fondo: 40, frente: 'abajo' },
        { tipo: 'mueble', nombre: 'Estantería', x: 266, y: 20, ancho: 105, fondo: 40, frente: 'abajo' },
        { tipo: 'mueble', nombre: 'Barra de colgar', x: 314, y: 70, ancho: 60, fondo: 130, frente: 'abajo' },
        { tipo: 'electrico', nombre: 'Interruptor', x: 250, y: 290, ancho: 8, fondo: 8, frente: 'abajo' },
      ],
      cotas: [
        { x1: 0, y1: 320, x2: 260, y2: 320, separacion: -45, supuesta: false },
        { x1: 260, y1: 320, x2: 380, y2: 320, separacion: -45, supuesta: false },
        { x1: 260, y1: 0, x2: 260, y2: 210, separacion: -22, supuesta: false },
      ],
      notas: [{ x: 190, y: -55, texto: 'Fachada: no tocar' }],
    },
    informe: {
      resumen: 'Levantas un tabique de pladur de lado a lado a 2,60 m de la pared izquierda, con una puerta de 72,5 cm junto a la pared del pasillo. Queda un vestidor de 1,20 × 3,20 m.',
      avisos: [
        { nivel: 'atencion', texto: 'Antes de atornillar el canal al techo y al suelo, comprueba con un detector que no pasan tubos ni cables.' },
        { nivel: 'info', texto: 'He supuesto el techo a 2,50 m. Mídelo antes de comprar placas y montantes.' },
      ],
      materiales: [
        { material: 'Placa de yeso laminado 15 mm (120 × 250)', cantidad: 6, unidad: 'placas', nota: '12,7 m² de dos caras + 10 %' },
        { material: 'Canal 48 mm (3 m)', cantidad: 3, unidad: 'piezas', nota: 'Suelo y techo' },
        { material: 'Montante 48 mm (3 m)', cantidad: 9, unidad: 'piezas', nota: 'Cada 60 cm y dos dobles en la puerta' },
        { material: 'Lana mineral 45 mm', cantidad: 7, unidad: 'm²', nota: '' },
        { material: 'Tornillo placa 25 mm', cantidad: 1, unidad: 'caja de 500', nota: '' },
        { material: 'Pasta de juntas', cantidad: 1, unidad: 'saco de 20 kg', nota: '' },
        { material: 'Cinta de juntas', cantidad: 1, unidad: 'rollo de 50 m', nota: '' },
        { material: 'Puerta en block 72,5 cm', cantidad: 1, unidad: 'unidad', nota: 'Hueco de obra 82 cm' },
      ],
      herramientas: ['Nivel láser o plomada', 'Atornillador', 'Cúter y escofina', 'Tijera de chapa', 'Llana y espátulas'],
      pasos: [
        { titulo: 'Replantear', detalle: 'Marca la línea del tabique en el suelo a 2,60 m de la pared izquierda y pásala al techo con el láser.' },
        { titulo: 'Canales y montantes', detalle: 'Fija los canales a suelo y techo, coloca montantes cada 60 cm y refuerza los dos lados de la puerta.' },
        { titulo: 'Primera cara y aislamiento', detalle: 'Atornilla las placas de un lado, mete la lana mineral y deja pasado el tubo del interruptor.' },
        { titulo: 'Segunda cara', detalle: 'Cierra el otro lado alternando las juntas respecto a la primera cara.' },
        { titulo: 'Juntas y puerta', detalle: 'Encinta y empasta en dos o tres manos; coloca la puerta en block cuando la pasta esté seca.' },
      ],
      tiempo_estimado: '3 o 4 días contando los secados',
      supuestos: ['Techo a 2,50 m'],
      profesional: ['Si el interruptor necesita una línea nueva desde el cuadro, que lo conecte un electricista autorizado.'],
    },
  },

  bano: {
    ficha: {
      titulo: 'Ducha en lugar de bañera',
      estancia: 'Baño',
      objetivo: 'Quitar la bañera, poner un plato de ducha y ganar el hueco de la despensa',
      estado_actual: 'Baño de 2,40 × 1,70 m con bañera de 1,60 m; al lado, una despensa de 0,80 m separada por un tabique fino',
      lo_que_quiere: 'Derribar el tabique de la despensa y poner un plato de ducha de 120 × 80 en su sitio',
      medidas: [
        { que: 'Largo del baño', valor_cm: 240, segura: true },
        { que: 'Fondo del baño', valor_cm: 170, segura: true },
        { que: 'Fondo de la despensa', valor_cm: 80, segura: false },
      ],
      materiales: 'Plato de resina 120 × 80, mampara fija',
      restricciones: '',
      supuestos: ['Despensa de 80 cm de fondo (no la ha medido)'],
    },
    plano: {
      titulo: 'Ducha en lugar de bañera',
      estancias: [{ nombre: 'Baño', puntos: [{ x: 5, y: 5 }, { x: 315, y: 5 }, { x: 315, y: 165 }, { x: 5, y: 165 }] }],
      muros: [
        { id: 'm1', x1: 0, y1: 0, x2: 320, y2: 0, grosor: 10, tipo: 'existente', material: 'Tabique', posible_carga: false, medida_supuesta: false },
        { id: 'm2', x1: 320, y1: 0, x2: 320, y2: 170, grosor: 25, tipo: 'existente', material: 'Muro de ladrillo', posible_carga: true, medida_supuesta: true },
        { id: 'm3', x1: 320, y1: 170, x2: 0, y2: 170, grosor: 10, tipo: 'existente', material: 'Tabique', posible_carga: false, medida_supuesta: false },
        { id: 'm4', x1: 0, y1: 170, x2: 0, y2: 0, grosor: 10, tipo: 'existente', material: 'Tabique', posible_carga: false, medida_supuesta: false },
        { id: 'm5', x1: 240, y1: 0, x2: 240, y2: 170, grosor: 5, tipo: 'derribar', material: 'Tabique de rasilla', posible_carga: false, medida_supuesta: false },
      ],
      huecos: [
        { muro_id: 'm3', tipo: 'puerta', desde: 200, ancho: 72, bisagra: 'inicio', hacia: 'un_lado', nuevo: false },
        { muro_id: 'm1', tipo: 'ventana', desde: 80, ancho: 60, bisagra: 'ninguna', hacia: 'un_lado', nuevo: false },
      ],
      elementos: [
        { tipo: 'sanitario', nombre: 'Plato 120×80', x: 196, y: 6, ancho: 120, fondo: 80, frente: 'abajo' },
        { tipo: 'sanitario', nombre: 'Inodoro', x: 20, y: 6, ancho: 40, fondo: 65, frente: 'abajo' },
        { tipo: 'sanitario', nombre: 'Lavabo', x: 6, y: 95, ancho: 45, fondo: 50, frente: 'derecha' },
        { tipo: 'fontaneria', nombre: 'Desagüe', x: 250, y: 40, ancho: 10, fondo: 10, frente: 'abajo' },
      ],
      cotas: [
        { x1: 240, y1: 0, x2: 320, y2: 0, separacion: 45, supuesta: true },
        { x1: 196, y1: 86, x2: 316, y2: 86, separacion: -25, supuesta: false },
      ],
      notas: [{ x: 120, y: 125, texto: 'Comprobar bajante' }],
    },
    informe: {
      resumen: 'Quitas la bañera y el tabique de la despensa, y pones un plato de ducha de 120 × 80 en esa esquina con mampara fija.',
      avisos: [
        { nivel: 'atencion', texto: 'Mira por dónde va el desagüe de la bañera y la pendiente hasta la bajante antes de elegir dónde va el sumidero del plato.' },
        { nivel: 'info', texto: 'El fondo de la despensa (80 cm) es supuesto: compruébalo antes de comprar el plato.' },
      ],
      materiales: [
        { material: 'Plato de ducha de resina 120 × 80', cantidad: 1, unidad: 'unidad', nota: '' },
        { material: 'Mampara fija 80 cm', cantidad: 1, unidad: 'unidad', nota: '' },
        { material: 'Lámina impermeabilizante', cantidad: 4, unidad: 'm²', nota: 'Suelo y 20 cm de pared' },
        { material: 'Azulejo (reponer)', cantidad: 3, unidad: 'm²', nota: 'Incluye 10 %' },
        { material: 'Cemento cola C2', cantidad: 2, unidad: 'sacos de 25 kg', nota: '' },
      ],
      herramientas: ['Maza y cincel', 'Radial', 'Nivel', 'Llana dentada'],
      pasos: [
        { titulo: 'Desmontar', detalle: 'Corta el agua, desmonta la bañera y retira el azulejo de ese rincón.' },
        { titulo: 'Derribar el tabique', detalle: 'Quita el tabique de rasilla de la despensa de arriba abajo, con cuidado de no golpear la pared del fondo.' },
        { titulo: 'Desagüe', detalle: 'Lleva el desagüe al sitio del sumidero con pendiente hacia la bajante.' },
        { titulo: 'Plato y alicatado', detalle: 'Nivela, impermeabiliza, asienta el plato y repón el azulejo.' },
      ],
      tiempo_estimado: '4 o 5 días',
      supuestos: ['Fondo de la despensa: 80 cm'],
      profesional: [],
    },
  },
};
