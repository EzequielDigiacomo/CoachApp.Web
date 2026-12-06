import { api } from './cliente'
import {
  MODULO_DEPORTIVO,
  type AtletaDto,
  type CrearEntrenamientoRequest,
  type EntrenamientoDto,
  type FiltrosEntrenamiento,
  type GuardarTrabajoRequest,
  type ModuloApp,
  type SesionHistorialDto,
  type TipoTrabajo,
  type TrabajoDto,
  type Turno,
} from '../tipos/api'

function aQuery(filtros: FiltrosEntrenamiento & { pagina?: number; tamano?: number }): string {
  const parametros = new URLSearchParams()

  if (filtros.desde) parametros.set('desde', filtros.desde)
  if (filtros.hasta) parametros.set('hasta', filtros.hasta)
  if (filtros.turno) parametros.set('turno', filtros.turno)
  if (filtros.sesion) parametros.set('sesion', String(filtros.sesion))
  if (filtros.pagina) parametros.set('pagina', String(filtros.pagina))
  // Por defecto pedimos hasta 200 (tope servidor 500) para no traer historial infinito.
  parametros.set('tamano', String(filtros.tamano ?? 200))

  const cadena = parametros.toString()
  return cadena ? `?${cadena}` : ''
}

export const entrenamientosApi = {
  listar: (filtros: FiltrosEntrenamiento, opciones?: RequestInit) =>
    api.get<EntrenamientoDto[]>(`/api/entrenamientos${aQuery(filtros)}`, opciones),

  obtener: (id: number, opciones?: RequestInit) =>
    api.get<EntrenamientoDto>(`/api/entrenamientos/${id}`, opciones),

  crear: (datos: CrearEntrenamientoRequest, opciones?: RequestInit) =>
    api.post<EntrenamientoDto>('/api/entrenamientos', datos, opciones),

  actualizar: (id: number, datos: CrearEntrenamientoRequest) =>
    api.put<EntrenamientoDto>(`/api/entrenamientos/${id}`, datos),

  eliminar: (id: number) => api.delete(`/api/entrenamientos/${id}`),

  agregarAtletas: (id: number, atletaIds: number[]) =>
    api.post<EntrenamientoDto>(`/api/entrenamientos/${id}/atletas`, { atletaIds }),

  quitarAtleta: (id: number, atletaId: number) =>
    api.delete<EntrenamientoDto>(`/api/entrenamientos/${id}/atletas/${atletaId}`),

  marcarAsistencia: (id: number, atletaId: number, asistio: boolean | null) =>
    api.patch<EntrenamientoDto>(`/api/entrenamientos/${id}/asistencia`, {
      atletaId,
      asistio,
    }),
}

export const atletasApi = {
  listar: (busqueda?: string, opciones?: RequestInit, modulo: ModuloApp = MODULO_DEPORTIVO) => {
    const parametros = new URLSearchParams()
    if (busqueda) parametros.set('busqueda', busqueda)
    parametros.set('modulo', modulo)
    return api.get<AtletaDto[]>(`/api/atletas?${parametros}`, opciones)
  },

  listarConFiltros: (
    filtros: { busqueda?: string; incluirInactivos?: boolean; modulo?: ModuloApp },
    opciones?: RequestInit,
  ) => {
    const parametros = new URLSearchParams()
    if (filtros.busqueda) parametros.set('busqueda', filtros.busqueda)
    if (filtros.incluirInactivos) parametros.set('incluirInactivos', 'true')
    parametros.set('modulo', filtros.modulo ?? MODULO_DEPORTIVO)
    return api.get<AtletaDto[]>(`/api/atletas?${parametros}`, opciones)
  },

  obtener: (id: number, opciones?: RequestInit) =>
    api.get<AtletaDto>(`/api/atletas/${id}`, opciones),

  guardarColores: (colores: { atletaId: number; color: string | null }[], opciones?: RequestInit) =>
    api.put<AtletaDto[]>('/api/atletas/colores', { colores }, opciones),
}

/** Los trabajos cuelgan del atleta dentro de la sesion. */
export const trabajosApi = {
  listar: (entrenamientoId: number, atletaId: number) =>
    api.get<TrabajoDto[]>(rutaTrabajos(entrenamientoId, atletaId)),

  crear: (entrenamientoId: number, atletaId: number, datos: GuardarTrabajoRequest) =>
    api.post<TrabajoDto>(rutaTrabajos(entrenamientoId, atletaId), datos),

  actualizar: (
    entrenamientoId: number,
    atletaId: number,
    trabajoId: number,
    datos: GuardarTrabajoRequest,
  ) => api.put<TrabajoDto>(`${rutaTrabajos(entrenamientoId, atletaId)}/${trabajoId}`, datos),

  eliminar: (entrenamientoId: number, atletaId: number, trabajoId: number) =>
    api.delete(`${rutaTrabajos(entrenamientoId, atletaId)}/${trabajoId}`),

  /** Todos los trabajos del atleta en todas sus sesiones, del mas nuevo al mas viejo. */
  historial: (atletaId: number) => api.get<TrabajoDto[]>(`/api/atletas/${atletaId}/trabajos`),
}

/** Sesiones en las que el atleta estuvo presente o ausente. */
export const asistenciaApi = {
  historial: (atletaId: number) => api.get<SesionHistorialDto[]>(`/api/atletas/${atletaId}/sesiones`),
}

function rutaTrabajos(entrenamientoId: number, atletaId: number): string {
  return `/api/entrenamientos/${entrenamientoId}/atletas/${atletaId}/trabajos`
}

export function etiquetaTurno(turno: Turno): string {
  return turno === 'Manana' ? 'Mañana' : 'Tarde'
}

/** Nombre completo del tipo de trabajo, para mostrar en pantalla. */
export function etiquetaTipoTrabajo(tipo: TipoTrabajo): string {
  switch (tipo) {
    case 'Gimnasio':
      return 'Gimnasio'
    case 'Tierra':
      return 'Tierra'
    case 'Agua':
      return 'Agua'
  }
}

/** En gimnasio la grilla es ejercicio -> series; en tierra y agua, parciales. */
export function esTrabajoDeGimnasio(tipo: TipoTrabajo): boolean {
  return tipo === 'Gimnasio'
}

/** Las paladas por minuto son propias de los trabajos de agua. */
export function esTrabajoDeAgua(tipo: TipoTrabajo): boolean {
  return tipo === 'Agua'
}
