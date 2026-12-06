import { api } from './cliente'
import type {
  AgendaEntrenamientoDto,
  AgendaFechasDto,
  EjercicioCatalogoDto,
  GrupoMuscularDto,
  MiPlanPersonalizadoDto,
  PlanAsignacionDto,
  PlanDiaDto,
  PlanEjercicioDto,
  PlanPersonalizadoDetalleDto,
  PlanPersonalizadoResumenDto,
  RegistroCargaDto,
} from '../tipos/api'

export const personalizadoApi = {
  listarPlanes: (signal?: AbortSignal) =>
    api.get<PlanPersonalizadoResumenDto[]>('/api/personalizado/planes', { signal }),

  obtenerPlan: (id: number, signal?: AbortSignal) =>
    api.get<PlanPersonalizadoDetalleDto>(`/api/personalizado/planes/${id}`, { signal }),

  miPlan: (signal?: AbortSignal) =>
    api.get<MiPlanPersonalizadoDto>('/api/personalizado/planes/mio', { signal }),

  crearPlan: (body: { nombre: string; notas?: string | null }) =>
    api.post<PlanPersonalizadoDetalleDto>('/api/personalizado/planes', body),

  actualizarPlan: (
    id: number,
    body: { nombre: string; notas?: string | null; activo: boolean },
  ) => api.put<PlanPersonalizadoDetalleDto>(`/api/personalizado/planes/${id}`, body),

  eliminarPlan: (id: number) => api.delete(`/api/personalizado/planes/${id}`),

  crearDia: (planId: number, body: { etiqueta: string; orden?: number }) =>
    api.post<PlanDiaDto>(`/api/personalizado/planes/${planId}/dias`, body),

  eliminarDia: (diaId: number) => api.delete(`/api/personalizado/planes/dias/${diaId}`),

  crearEjercicio: (
    diaId: number,
    body: {
      ejercicioExternoId?: string | null
      nombre: string
      seriesObjetivo: string
      repsObjetivo?: string | null
      descansoSegundos?: number | null
      notas?: string | null
    },
  ) =>
    api.post<PlanEjercicioDto>(
      `/api/personalizado/planes/dias/${diaId}/ejercicios`,
      body,
    ),

  eliminarEjercicio: (ejercicioId: number) =>
    api.delete(`/api/personalizado/planes/ejercicios/${ejercicioId}`),

  asignar: (planId: number, atletaId: number) =>
    api.post<PlanAsignacionDto>(`/api/personalizado/planes/${planId}/asignaciones`, {
      atletaId,
    }),

  desactivarAsignacion: (asignacionId: number) =>
    api.post<PlanAsignacionDto>(
      `/api/personalizado/planes/asignaciones/${asignacionId}/desactivar`,
      {},
    ),

  listarGrupos: (signal?: AbortSignal) =>
    api.get<GrupoMuscularDto[]>('/api/personalizado/ejercicios/grupos', { signal }),

  buscarEjercicios: (
    params?: { q?: string; grupo?: string; signal?: AbortSignal },
  ) => {
    const qs = new URLSearchParams()
    if (params?.q?.trim()) {
      qs.set('q', params.q.trim())
    }
    if (params?.grupo?.trim()) {
      qs.set('grupo', params.grupo.trim())
    }
    const sufijo = qs.toString() ? `?${qs}` : ''
    return api.get<EjercicioCatalogoDto[]>(`/api/personalizado/ejercicios${sufijo}`, {
      signal: params?.signal,
    })
  },

  listarCargas: (params: {
    planEjercicioId?: number
    fecha?: string
    atletaId?: number
    signal?: AbortSignal
  }) => {
    const qs = new URLSearchParams()
    if (params.planEjercicioId != null) {
      qs.set('planEjercicioId', String(params.planEjercicioId))
    }
    if (params.fecha) {
      qs.set('fecha', params.fecha)
    }
    if (params.atletaId != null) {
      qs.set('atletaId', String(params.atletaId))
    }
    const sufijo = qs.toString() ? `?${qs}` : ''
    return api.get<RegistroCargaDto[]>(`/api/personalizado/cargas${sufijo}`, {
      signal: params.signal,
    })
  },

  registrarCarga: (body: {
    planEjercicioId: number
    fecha: string
    serie: number
    kg: number
    reps?: number | null
  }) => api.post<RegistroCargaDto>('/api/personalizado/cargas', body),

  obtenerAgenda: (atletaId: number, signal?: AbortSignal) =>
    api.get<AgendaEntrenamientoDto>(`/api/personalizado/agenda/${atletaId}`, { signal }),

  guardarAgenda: (
    atletaId: number,
    body: { diasSemana: number[]; fechasExtra: string[]; fechasExcluidas: string[] },
  ) => api.put<AgendaEntrenamientoDto>(`/api/personalizado/agenda/${atletaId}`, body),

  miAgenda: (params: { desde: string; hasta: string; signal?: AbortSignal }) => {
    const qs = new URLSearchParams({ desde: params.desde, hasta: params.hasta })
    return api.get<AgendaFechasDto>(`/api/personalizado/agenda/mia?${qs}`, {
      signal: params.signal,
    })
  },
}
