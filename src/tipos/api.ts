/**
 * Tipos que espejan los DTO del backend .NET.
 * Si cambia un DTO en Entidades/DTOs, este archivo es el que hay que actualizar.
 */

export type RolUsuario = 'SuperAdmin' | 'Entrenador' | 'Atleta'

/** 1 = canotaje, 2 = gym personalizado. */
export type ModuloApp = 'EntrenamientoDeportivo' | 'EntrenamientosPersonalizados'

export const MODULO_DEPORTIVO = 'EntrenamientoDeportivo' as const
export const MODULO_PERSONALIZADO = 'EntrenamientosPersonalizados' as const

export function esStaff(rol: RolUsuario | undefined): boolean {
  return rol === 'SuperAdmin' || rol === 'Entrenador'
}

export function esSuperAdmin(rol: RolUsuario | undefined): boolean {
  return rol === 'SuperAdmin'
}

export interface UsuarioDto {
  id: number
  nombreUsuario: string
  email: string
  nombre: string
  apellido: string
  rol: RolUsuario
  /** Puede faltar en sesiones viejas guardadas en localStorage. */
  modulo?: ModuloApp
  atletaId?: number | null
  activo: boolean
  fechaCreacion: string
  ultimoAcceso: string | null
}

export interface LoginRequest {
  nombreUsuario: string
  password: string
}

export interface LoginResponse {
  token: string
  expira: string
  usuario: UsuarioDto
}

/** DateOnly viaja como texto "YYYY-MM-DD". */
export interface AtletaDto {
  id: number
  nombre: string
  apellido: string
  fechaNacimiento: string
  edad: number
  /** Puede faltar si la API en ejecucion es anterior a las categorias. */
  categorias?: string[]
  club: string | null
  email: string | null
  dni: string
  telefono: string | null
  /** Color de identificación (#RRGGBB). Puede faltar en APIs viejas. */
  color?: string | null
  /** 1 = Deportivo, 2 = Personalizados. */
  modulo?: ModuloApp
  activo: boolean
  fechaAlta: string
  /** JSON del cuestionario de ingreso (módulo personalizado). */
  cuestionarioJson?: string | null
  cuestionarioCompleto?: boolean
}

export interface CrearAtletaRequest {
  nombre: string
  apellido: string
  fechaNacimiento: string
  club?: string | null
  email?: string | null
  dni: string
  telefono?: string | null
  /** Módulo al que pertenece el alta. */
  modulo?: ModuloApp
  /** Fecha de alta en el sistema (YYYY-MM-DD). */
  fechaAlta?: string | null
}

/* ---------- Entrenamientos ---------- */

export type Turno = 'Manana' | 'Tarde'

export interface AtletaEnEntrenamientoDto {
  atletaId: number
  nombre: string
  apellido: string
  dni: string
  edad: number
  /** Color de identificación (#RRGGBB). */
  color?: string | null
  /** Puede faltar si la API en ejecucion es anterior a las categorias. */
  categorias?: string[]
  /** null cuando todavia no se marco la asistencia. */
  asistio: boolean | null
  /** Cantidad de trabajos o controles cargados en la sesion. */
  cantidadTrabajos: number
  /** Resumen de lo cargado, para adelantar en la fila. Vacio si no hay nada. */
  resumenTrabajos?: ResumenTrabajoDto[]
  /** Actividad de Garmin del dia, si el nombre coincidio con un amigo. */
  garmin: ActividadGarminDto | null
}

/** Un ejercicio del resumen: su nombre y los kg de sus series, en orden. */
export interface ResumenEjercicioDto {
  nombre: string
  /** Pesos cargados. No entran las series que quedaron sin kg. */
  kilos: number[]
}

/**
 * Resumen corto de un trabajo para la fila del atleta: los kg en gimnasio y
 * la mejor marca en los trabajos con parciales (tierra y agua).
 */
export interface ResumenTrabajoDto {
  tipo: TipoTrabajo
  ejercicios: ResumenEjercicioDto[]
  /** Tiempo total (suma de parciales); null en los trabajos de gimnasio. */
  mejorTiempo: string | null
}

export interface EntrenamientoDto {
  id: number
  fecha: string
  turno: Turno
  sesion: number
  /** Gimnasio, tierra o agua: fija el tipo de los trabajos. */
  tipo: TipoTrabajo
  descripcion: string | null
  club: string | null
  fechaCreacion: string
  cantidadAtletas: number
  cantidadPresentes: number
  cantidadAusentes: number
  cantidadSinMarcar: number
  /** Vacio en el listado; completo en el detalle. */
  atletas: AtletaEnEntrenamientoDto[]
  /** Botes de equipo de la sesion. Vacio en el listado. */
  equipos?: EquipoEnEntrenamientoDto[]
}

export type TipoBote = 'K2' | 'K4'

export interface EquipoMiembroDto {
  atletaId: number
  nombre: string
  apellido: string
  color?: string | null
  orden: number
}

export interface EquipoDto {
  id: number
  tipo: TipoBote
  etiqueta: string
  activo: boolean
  fechaCreacion: string
  miembros: EquipoMiembroDto[]
}

export interface EquipoEnEntrenamientoDto {
  id: number
  tipo: TipoBote
  etiqueta: string
  equipoId: number | null
  miembros: EquipoMiembroDto[]
  cantidadTrabajos: number
  resumenTrabajos: ResumenTrabajoDto[]
}

/** Actividad de un amigo de Garmin, el dia de la sesion. */
export interface ActividadGarminDto {
  actividadId: number
  nombre: string
  tipo: string | null
  /** Hora local de inicio, "08:12". */
  inicio: string | null
  distanciaMetros: number | null
  duracionSegundos: number | null
  fcPromedio: number | null
  fcMaxima: number | null
  cadencia: number | null
  calorias: number | null
  url: string
}

export interface EstadoGarminDto {
  vinculada: boolean
  nombre: string | null
}

export interface SincronizacionGarminDto {
  entrenamiento: EntrenamientoDto
  avisos: string[]
}

export interface TramoPreviewGarminDto {
  indice: number
  metros: number
  tiempo: string
  ppm: number | null
}

export interface ActividadPreviewGarminDto {
  actividadId: number
  nombre: string
  tipo: string | null
  inicio: string | null
  distanciaMetros: number | null
  duracionSegundos: number | null
  coincideTipoSesion: boolean
  tramos: TramoPreviewGarminDto[]
}

export interface AtletaPreviewGarminDto {
  atletaId: number
  nombre: string
  apellido: string
  actividades: ActividadPreviewGarminDto[]
}

export interface PreviewGarminDto {
  avisos: string[]
  requiereEleccion: boolean
  atletas: AtletaPreviewGarminDto[]
}

export interface ImportarActividadGarminRequest {
  actividadId: number
  indicesTramos: number[]
}

export interface ImportarAtletaGarminRequest {
  atletaId: number
  actividades: ImportarActividadGarminRequest[]
}

export interface ImportarGarminRequest {
  atletas: ImportarAtletaGarminRequest[]
}

export interface AmigoCalendarioGarminDto {
  nombre: string
  /** Usuario de Garmin. Puede faltar si la API en ejecucion es anterior. */
  clave?: string
  cargo: boolean
}

export interface DiaCalendarioGarminDto {
  fecha: string
  amigos: AmigoCalendarioGarminDto[]
}

export interface CalendarioGarminDto {
  desde: string
  hasta: string
  dias: DiaCalendarioGarminDto[]
}

export interface SesionHistorialDto {
  entrenamientoId: number
  fecha: string
  turno: Turno
  sesion: number
  tipo: TipoTrabajo
  asistio: boolean
}

export interface CrearEntrenamientoRequest {
  fecha: string
  turno: Turno
  sesion: number
  tipo: TipoTrabajo
  descripcion?: string | null
  club?: string | null
  atletaIds?: number[]
}

export interface FiltrosEntrenamiento {
  desde?: string
  hasta?: string
  turno?: Turno
  sesion?: number
}

/* ---------- Trabajos del atleta en una sesion ---------- */

/**
 * Una muestra de paladas por minuto (ppm) tomada durante un trabajo de agua.
 * El tiempo es el momento de la toma, contado desde el inicio del trabajo.
 */
export interface PaladaDto {
  id: number
  /** Ya normalizado por el backend, por ejemplo "1:40". */
  tiempo: string
  ppm: number
  orden: number
}

export interface ParcialDto {
  id: number
  distanciaMetros: number
  /** Ya normalizado por el backend, por ejemplo "2:12". */
  tiempo: string
  /** Diferencia con el parcial anterior. null en el primero. */
  parcial: string | null
  /** Muestras de ppm que caen dentro de este parcial segun su tiempo. */
  paladas: PaladaDto[]
  orden: number
}

/** Lugar donde se hizo un trabajo. */
export type TipoTrabajo = 'Gimnasio' | 'Tierra' | 'Agua'

/** Una serie de un ejercicio de gimnasio. */
export interface SerieDto {
  id: number
  repeticiones: number
  porcentaje: number | null
  pesoKg: number | null
  orden: number
}

/** Un ejercicio con sus series, de un trabajo de gimnasio. */
export interface EjercicioDto {
  id: number
  nombre: string
  orden: number
  series: SerieDto[]
}

export interface TrabajoDto {
  id: number
  entrenamientoId: number
  atletaId: number | null
  entrenamientoEquipoId?: number | null
  tipo: TipoTrabajo
  /** Hora del dia en que se hizo el trabajo, "09:30". */
  horaInicio: string | null
  observaciones: string | null
  fechaCreacion: string
  /** Marcas de los trabajos de tierra y agua, en orden de toma. */
  parciales: ParcialDto[]
  /** Ejercicios de los trabajos de gimnasio. */
  ejercicios: EjercicioDto[]
  /** Muestras de ppm de los trabajos de agua, en orden de toma. */
  paladas: PaladaDto[]
  /** Datos de la sesion. Llegan completos en el historial del atleta. */
  entrenamientoFecha: string | null
  entrenamientoTurno: Turno | null
  entrenamientoSesion: number | null
  /** True si ya se promociono a control(es) del historial. */
  esControl?: boolean
}

export interface GuardarParcialRequest {
  distanciaMetros: number
  /** Se escribe a mano: "2:12" o "1:02:03". */
  tiempo: string
}

/** Una muestra de ppm que viene del formulario. */
export interface GuardarPaladaRequest {
  /** Momento de la toma desde el inicio del trabajo: "15" o "1:40". */
  tiempo: string
  ppm: number
}

export interface GuardarSerieRequest {
  repeticiones: number
  porcentaje?: number | null
  pesoKg?: number | null
}

export interface GuardarEjercicioRequest {
  nombre: string
  series: GuardarSerieRequest[]
}

export interface GuardarTrabajoRequest {
  tipo: TipoTrabajo
  horaInicio?: string | null
  observaciones?: string | null
  /** Para tierra y agua. Al menos uno. */
  parciales?: GuardarParcialRequest[]
  /** Para gimnasio. Al menos un ejercicio, cada uno con al menos una serie. */
  ejercicios?: GuardarEjercicioRequest[]
  /** Para agua. Muestras de ppm con su tiempo. */
  paladas?: GuardarPaladaRequest[]
}

/* ---------- Controles independientes de sesion ---------- */

export interface ControlSerieDto {
  id: number
  repeticiones: number
  pesoKg: number | null
  esUnoRm: boolean
  orden: number
}

export interface ControlEjercicioDto {
  id: number
  nombre: string
  orden: number
  series: ControlSerieDto[]
}

export interface ControlDto {
  id: number
  atletaId: number
  atletaNombre: string | null
  atletaColor?: string | null
  tipo: TipoTrabajo
  /** DateOnly: "YYYY-MM-DD". */
  fecha: string
  /** Sin kilos ni 1RM: solo ejercicio y repeticiones. */
  esAutoCarga?: boolean
  /** Agua: distancia en metros. */
  distanciaMetros?: number | null
  /** Agua: tiempo logrado, ya formateado. */
  tiempo?: string | null
  /** Agua: tiempo testigo de referencia. */
  tiempoTestigo?: string | null
  /** Agua: año del tiempo testigo. */
  anioTestigo?: number | null
  /** Agua: velocidad promedio km/h. */
  velocidadKmh?: number | null
  /** Categoria etaria del atleta. */
  categoria?: string | null
  /** Diferencia vs testigo (+ mas lento / - mas rapido). */
  diferenciaTestigo?: string | null
  observaciones: string | null
  fechaCreacion: string
  /** Trabajo de sesion origen, si se marco desde un entrenamiento. */
  trabajoId?: number | null
  ejercicios: ControlEjercicioDto[]
}

export interface GuardarControlSerieRequest {
  repeticiones: number
  pesoKg?: number | null
  esUnoRm: boolean
}

export interface GuardarControlEjercicioRequest {
  nombre: string
  series: GuardarControlSerieRequest[]
}

export interface GuardarControlRequest {
  atletaId: number
  tipo: TipoTrabajo
  fecha: string
  esAutoCarga?: boolean
  distanciaMetros?: number | null
  tiempo?: string | null
  tiempoTestigo?: string | null
  anioTestigo?: number | null
  observaciones?: string | null
  ejercicios?: GuardarControlEjercicioRequest[]
}

/* ---------- Anotaciones ---------- */

export type OrigenAnotacion = 'Manual' | 'Audio'

/**
 * Una anotacion del entrenador. Los vinculos son opcionales: puede ser una
 * nota general, de un atleta, de una sesion o de un trabajo puntual.
 */
export interface AnotacionDto {
  id: number
  titulo: string | null
  texto: string
  origen: OrigenAnotacion
  /** true cuando hay que revisar la transcripcion de audio. */
  requiereRevision: boolean
  fechaCreacion: string

  atletaId: number | null
  atletaNombre: string | null
  atletaApellido: string | null
  atletaColor?: string | null

  entrenamientoId: number | null
  /** DateOnly viaja como texto "YYYY-MM-DD". */
  entrenamientoFecha: string | null
  entrenamientoTurno: Turno | null
  entrenamientoSesion: number | null

  trabajoId: number | null
  trabajoTipo: TipoTrabajo | null
  trabajoHoraInicio: string | null

  usuarioId: number | null
  usuarioNombre: string | null
}

export interface GuardarAnotacionRequest {
  titulo?: string | null
  texto: string
  atletaId?: number | null
  entrenamientoId?: number | null
  /** Si viene, el atleta y la sesion se toman del trabajo. */
  trabajoId?: number | null
}

export interface FiltrosAnotacion {
  atletaId?: number
  entrenamientoId?: number
  trabajoId?: number
  busqueda?: string
}

/* ---------- Importar desde una planilla de Google Sheets ---------- */

/** Una fila de la planilla, con el numero que ocupa en la hoja. */
export interface FilaHojaDto {
  /** Numero de fila en la planilla, tal como se ve en Excel. */
  numero: number
  /** El texto de cada celda, tal cual esta escrito en la hoja. */
  celdas: string[]
}

export interface HojaLeidaDto {
  /** Nombre de la pestaña que se leyo. */
  pestana: string
  /** Cantidad de columnas de la tabla. */
  columnas: number
  /** Numero de la primera columna (1 = A), para rotular con las letras reales. */
  columnaInicial: number
  filas: FilaHojaDto[]
}

export interface LeerHojaRequest {
  /** Link de la planilla compartida por enlace. */
  url: string
  /** Nombre de la pestaña. No hace falta para listarlas. */
  pestana?: string | null
  /** Celdas a leer, del estilo "B4:E49". Sin esto, la pestaña entera. */
  rango?: string | null
}

export interface CuentaAtletaDto {
  atletaId: number
  nombre: string
  apellido: string
  color?: string | null
  emailAtleta: string | null
  usuarioId: number | null
  nombreUsuario: string | null
  email: string | null
  activo: boolean | null
  modulo?: ModuloApp | null
}

/* ---------- Entrenamientos personalizados (gym) ---------- */

export interface PlanPersonalizadoResumenDto {
  id: number
  nombre: string
  notas: string | null
  activo: boolean
  cantidadDias: number
  cantidadAsignacionesActivas: number
  fechaCreacion: string
}

export interface PlanEjercicioDto {
  id: number
  orden: number
  ejercicioExternoId: string | null
  nombre: string
  seriesObjetivo: string
  repsObjetivo: string | null
  descansoSegundos: number | null
  notas: string | null
}

export interface PlanDiaDto {
  id: number
  orden: number
  etiqueta: string
  ejercicios: PlanEjercicioDto[]
}

export interface PlanAsignacionDto {
  id: number
  atletaId: number
  nombreAtleta: string
  apellidoAtleta: string
  fechaAsignacion: string
  fechaFin: string | null
  activa: boolean
}

export interface PlanPersonalizadoDetalleDto {
  id: number
  nombre: string
  notas: string | null
  activo: boolean
  fechaCreacion: string
  dias: PlanDiaDto[]
  asignaciones: PlanAsignacionDto[]
}

export interface MiPlanPersonalizadoDto {
  asignacionId: number
  planId: number
  nombre: string
  notas: string | null
  fechaAsignacion: string
  dias: PlanDiaDto[]
}

export interface EjercicioCatalogoDto {
  id: string
  nombre: string
  categoria: string | null
  categoriaId?: string | null
  musculos: string | null
  equipamiento: string | null
  imagenUrl: string | null
  videoUrl?: string | null
}

export interface GrupoMuscularDto {
  id: string
  nombre: string
  nombreOriginal: string
}

export interface RegistroCargaDto {
  id: number
  planEjercicioId: number
  /** Nombre del ejercicio (puede faltar en APIs viejas). */
  nombreEjercicio?: string
  atletaId: number
  fecha: string
  serie: number
  kg: number
  reps: number | null
  fechaRegistro: string
}

export interface AgendaEntrenamientoDto {
  atletaId: number
  /** 0=dom … 6=sáb */
  diasSemana: number[]
  fechasExtra: string[]
  fechasExcluidas: string[]
}

export interface AgendaFechasDto {
  fechas: string[]
}

export interface NotaAtletaDto {
  id: number
  atletaId: number
  nombre: string
  apellido: string
  color?: string | null
  texto: string
  fechaCreacion: string
}

/* ---------- Avisos del staff hacia los atletas ---------- */

export interface AvisoDto {
  id: number
  titulo: string
  texto: string
  link?: string | null
  activo: boolean
  fechaCreacion: string
}

export interface GuardarAvisoRequest {
  titulo: string
  texto: string
  link?: string | null
  activo: boolean
}

export interface ColorAtletaItem {
  atletaId: number
  color: string | null
}

export interface GuardarColoresAtletasRequest {
  colores: ColorAtletaItem[]
}
