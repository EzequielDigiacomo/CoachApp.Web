/** Cuestionario de ingreso orientado a entrenadores (estilo PAR-Q / anamnesis). */

export type ValorSiNo = 'si' | 'no' | ''

export interface RespuestaSiNo {
  valor: ValorSiNo
  detalle: string
}

export interface CuestionarioAlumno {
  version: 1
  respuestas: {
    corazon: RespuestaSiNo
    dolorPecho: RespuestaSiNo
    mareos: RespuestaSiNo
    enfermedadCronica: RespuestaSiNo
    medicacion: RespuestaSiNo
    lesiones: RespuestaSiNo
    supervisionMedica: RespuestaSiNo
    embarazo: RespuestaSiNo
    experienciaGym: RespuestaSiNo
    objetivo: string
    actividadActual: string
    notas: string
  }
}

export interface PreguntaSiNo {
  id:
    | 'corazon'
    | 'dolorPecho'
    | 'mareos'
    | 'enfermedadCronica'
    | 'medicacion'
    | 'lesiones'
    | 'supervisionMedica'
    | 'embarazo'
    | 'experienciaGym'
  titulo: string
  ayuda?: string
  placeholderDetalle?: string
}

export const PREGUNTAS_SI_NO: PreguntaSiNo[] = [
  {
    id: 'corazon',
    titulo: '¿Un médico le diagnosticó problemas cardíacos o hipertensión?',
    placeholderDetalle: 'Cuál / desde cuándo…',
  },
  {
    id: 'dolorPecho',
    titulo: '¿Siente dolor en el pecho en reposo, en el día a día o al hacer ejercicio?',
    placeholderDetalle: 'Cuándo aparece y cómo es…',
  },
  {
    id: 'mareos',
    titulo:
      '¿En los últimos 12 meses tuvo mareos con pérdida de equilibrio o pérdida de conocimiento?',
    ayuda: 'Si el mareo fue solo por hiperventilación en esfuerzo intenso, puede marcar No.',
    placeholderDetalle: 'Cuándo / contexto…',
  },
  {
    id: 'enfermedadCronica',
    titulo: '¿Le diagnosticaron otra enfermedad crónica (diabetes, asma, tiroides, etc.)?',
    placeholderDetalle: 'Cuáles…',
  },
  {
    id: 'medicacion',
    titulo: '¿Toma medicación de forma habitual?',
    placeholderDetalle: 'Medicamentos y para qué…',
  },
  {
    id: 'lesiones',
    titulo:
      '¿Tiene (o tuvo en los últimos 12 meses) alguna lesión ósea, articular o muscular que pueda empeorar con el ejercicio?',
    placeholderDetalle: 'Dónde (rodilla, espalda, hombro…) y limitaciones…',
  },
  {
    id: 'supervisionMedica',
    titulo: '¿Un médico le indicó hacer actividad física solo bajo supervisión médica?',
    placeholderDetalle: 'Qué le indicó…',
  },
  {
    id: 'embarazo',
    titulo: '¿Está embarazada o en postparto reciente? (si no aplica, marque No)',
    placeholderDetalle: 'Semana / mes postparto…',
  },
  {
    id: 'experienciaGym',
    titulo: '¿Tiene experiencia previa en gimnasio o entrenamiento guiado?',
    placeholderDetalle: 'Cuánto tiempo / qué tipo…',
  },
]

function vacia(): RespuestaSiNo {
  return { valor: '', detalle: '' }
}

function leerSiNo(v: unknown): RespuestaSiNo {
  if (!v || typeof v !== 'object') return vacia()
  const o = v as { valor?: unknown; detalle?: unknown }
  return {
    valor: o.valor === 'si' || o.valor === 'no' ? o.valor : '',
    detalle: typeof o.detalle === 'string' ? o.detalle : '',
  }
}

export function cuestionarioVacio(): CuestionarioAlumno {
  return {
    version: 1,
    respuestas: {
      corazon: vacia(),
      dolorPecho: vacia(),
      mareos: vacia(),
      enfermedadCronica: vacia(),
      medicacion: vacia(),
      lesiones: vacia(),
      supervisionMedica: vacia(),
      embarazo: vacia(),
      experienciaGym: vacia(),
      objetivo: '',
      actividadActual: '',
      notas: '',
    },
  }
}

export function parsearCuestionario(json: string | null | undefined): CuestionarioAlumno {
  const base = cuestionarioVacio()
  if (!json?.trim()) return base
  try {
    const raw = JSON.parse(json) as { respuestas?: Record<string, unknown> }
    const r = raw.respuestas ?? {}
    return {
      version: 1,
      respuestas: {
        corazon: leerSiNo(r.corazon),
        dolorPecho: leerSiNo(r.dolorPecho),
        mareos: leerSiNo(r.mareos),
        enfermedadCronica: leerSiNo(r.enfermedadCronica),
        medicacion: leerSiNo(r.medicacion),
        lesiones: leerSiNo(r.lesiones),
        supervisionMedica: leerSiNo(r.supervisionMedica),
        embarazo: leerSiNo(r.embarazo),
        experienciaGym: leerSiNo(r.experienciaGym),
        objetivo: typeof r.objetivo === 'string' ? r.objetivo : '',
        actividadActual: typeof r.actividadActual === 'string' ? r.actividadActual : '',
        notas: typeof r.notas === 'string' ? r.notas : '',
      },
    }
  } catch {
    return base
  }
}

/** Completo = todas las sí/no respondidas (los textos libres son opcionales). */
export function cuestionarioEstaCompleto(c: CuestionarioAlumno): boolean {
  return PREGUNTAS_SI_NO.every((p) => {
    const r = c.respuestas[p.id]
    return r.valor === 'si' || r.valor === 'no'
  })
}
