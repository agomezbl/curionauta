// Formatos fijos (JSON Schema) que devuelve cada agente. La API de Claude los hace cumplir
// con «salidas estructuradas»: así el código nunca recibe algo inesperado.
// Reglas de la API: todo objeto con additionalProperties:false y todas sus propiedades en required;
// sin oneOf (se usa anyOf); minimum/maximum no se hacen cumplir, por eso los comprueba comprobar.js.

const obj = (props) => ({ type: 'object', properties: props, required: Object.keys(props), additionalProperties: false });
const arr = (items) => ({ type: 'array', items });
const str = (description) => (description ? { type: 'string', description } : { type: 'string' });
const num = (description) => (description ? { type: 'number', description } : { type: 'number' });
const bool = (description) => (description ? { type: 'boolean', description } : { type: 'boolean' });
const enu = (values, description) => (description ? { type: 'string', enum: values, description } : { type: 'string', enum: values });
const numONulo = (description) => ({ anyOf: [{ type: 'number' }, { type: 'null' }], description });

// ── Capataz (Haiku): pregunta o resume en una ficha ─────────────────────────────
export const FICHA = obj({
  titulo: str('Nombre corto de la obra, p. ej. «Tabique en el dormitorio pequeño»'),
  estancia: str('Habitación o zona del piso'),
  objetivo: str('Qué quiere conseguir, en una frase'),
  estado_actual: str('Cómo está ahora (materiales, lo que hay), lo que se sepa'),
  lo_que_quiere: str('Qué quiere hacer exactamente, con detalle'),
  medidas: arr(obj({
    que: str('A qué corresponde la medida, p. ej. «largo de la pared del fondo»'),
    valor_cm: numONulo('Valor en centímetros, o null si no se sabe'),
    segura: bool('true si la dijo él o se ve clara en una foto; false si es un supuesto'),
  })),
  materiales: str('Materiales que quiere usar o tiene, si los ha dicho'),
  restricciones: str('Límites: presupuesto, plazos, cosas que no se pueden tocar…'),
  supuestos: arr(str()),
});

export const CAPATAZ = obj({
  tipo: enu(['preguntas', 'ficha'], '«preguntas» si falta algo importante; «ficha» cuando ya se puede dibujar'),
  decir: str('Lo que el Aparejador dice en voz alta: cercano, de tú, una o dos frases cortas'),
  preguntas: arr(obj({
    texto: str('Pregunta corta y concreta, de una en una'),
    respuestas_rapidas: arr(str('Respuesta de un toque, de 1 a 4 palabras')),
  })),
  ficha: FICHA,
  cuaderno: arr(obj({
    clave: str('Dato fijo del piso, p. ej. «cocina: medidas»'),
    valor: str('Lo que ha confirmado él, p. ej. «3,20 × 2,80 m, techo 2,50 m»'),
  })),
});

// ── Delineante (Opus): el plano como datos + el informe de obra ─────────────────
const punto = obj({ x: num('cm'), y: num('cm') });

export const PLANO = obj({
  titulo: str(),
  estancias: arr(obj({ nombre: str(), puntos: arr(punto) })),
  muros: arr(obj({
    id: str('Identificador corto y único, p. ej. «m1»'),
    x1: num('cm'), y1: num('cm'), x2: num('cm'), y2: num('cm'),
    grosor: num('cm, p. ej. 10 tabique, 15–30 muro'),
    tipo: enu(['existente', 'nuevo', 'derribar']),
    material: str(),
    posible_carga: bool('true si podría ser un muro de carga o no se sabe'),
    medida_supuesta: bool('true si su largo no está confirmado'),
  })),
  huecos: arr(obj({
    muro_id: str(),
    tipo: enu(['puerta', 'ventana', 'paso']),
    desde: num('cm desde el extremo (x1,y1) del muro hasta el borde del hueco'),
    ancho: num('cm'),
    bisagra: enu(['inicio', 'fin', 'ninguna'], 'Puerta: bisagras en el borde más cercano a (x1,y1) = inicio, o al otro = fin. Ventana y paso: ninguna'),
    hacia: enu(['un_lado', 'otro_lado'], 'Hacia dónde abre la puerta: un_lado = a la izquierda yendo de (x1,y1) a (x2,y2) (con y hacia abajo)'),
    nuevo: bool('true si el hueco se abre en esta obra; false si ya existe'),
  })),
  elementos: arr(obj({
    tipo: enu(['mueble', 'sanitario', 'cocina', 'electrico', 'fontaneria', 'otro']),
    nombre: str(),
    x: num('cm, esquina superior izquierda de lo que ocupa en planta'), y: num('cm'),
    ancho: num('cm que ocupa en el eje x'), fondo: num('cm que ocupa en el eje y'),
    frente: enu(['abajo', 'arriba', 'izquierda', 'derecha'], 'Hacia dónde mira su frente (la cama, los pies; el inodoro, el asiento)'),
  })),
  cotas: arr(obj({
    x1: num(), y1: num(), x2: num(), y2: num(),
    separacion: num('cm hacia la izquierda de la línea (positivo) o derecha (negativo)'),
    supuesta: bool(),
  })),
  notas: arr(obj({ x: num(), y: num(), texto: str('Nota breve en el plano') })),
});

export const INFORME = obj({
  resumen: str('Qué se va a hacer, en 2–3 frases sencillas'),
  avisos: arr(obj({ nivel: enu(['importante', 'atencion', 'info']), texto: str() })),
  materiales: arr(obj({ material: str(), cantidad: num(), unidad: str(), nota: str('Incluye el margen o vacío') })),
  herramientas: arr(str()),
  pasos: arr(obj({ titulo: str(), detalle: str() })),
  tiempo_estimado: str('Para una persona con experiencia, p. ej. «2 o 3 días»'),
  supuestos: arr(str()),
  profesional: arr(str('Partes que debe hacer un profesional autorizado')),
});

export const DELINEANTE = obj({ plano: PLANO, informe: INFORME });

// ── Revisor (Sonnet) ────────────────────────────────────────────────────────────
export const REVISOR = obj({
  aprobado: bool('true si se puede enseñar tal cual'),
  problemas: arr(obj({ gravedad: enu(['grave', 'leve']), texto: str() })),
  notas_para_delineante: str('Qué corregir, concreto; vacío si está aprobado'),
});
