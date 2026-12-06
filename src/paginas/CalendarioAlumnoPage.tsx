import { Block, Button, Preloader } from 'konsta/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '../api/cliente'
import { personalizadoApi } from '../api/personalizado'
import { MarcoPagina } from '../ui/MarcoPagina'

const NOMBRES_MES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

const DOW = ['D', 'L', 'M', 'X', 'J', 'V', 'S']

function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function primerDiaMes(anio: number, mes: number): Date {
  return new Date(anio, mes, 1)
}

function ultimoDiaMes(anio: number, mes: number): Date {
  return new Date(anio, mes + 1, 0)
}

export function CalendarioAlumnoPage() {
  const navegar = useNavigate()
  const hoy = useMemo(() => new Date(), [])
  const [cursor, setCursor] = useState(() => ({
    anio: hoy.getFullYear(),
    mes: hoy.getMonth(),
  }))
  const [fechasPlan, setFechasPlan] = useState<Set<string>>(new Set())
  const [fechasConCarga, setFechasConCarga] = useState<Set<string>>(new Set())
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const desde = iso(primerDiaMes(cursor.anio, cursor.mes))
  const hasta = iso(ultimoDiaMes(cursor.anio, cursor.mes))

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const [agenda, cargas] = await Promise.all([
        personalizadoApi.miAgenda({ desde, hasta }),
        personalizadoApi.listarCargas({}),
      ])
      setFechasPlan(new Set((agenda.fechas ?? []).map((f) => f.slice(0, 10))))
      const conCarga = new Set<string>()
      for (const c of cargas) {
        const f = c.fecha.slice(0, 10)
        if (f >= desde && f <= hasta) {
          conCarga.add(f)
        }
      }
      setFechasConCarga(conCarga)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo cargar el calendario.')
      setFechasPlan(new Set())
    } finally {
      setCargando(false)
    }
  }, [desde, hasta])

  useEffect(() => {
    void cargar()
  }, [cargar])

  const celdas = useMemo(() => {
    const primero = primerDiaMes(cursor.anio, cursor.mes)
    const ultimo = ultimoDiaMes(cursor.anio, cursor.mes)
    const offset = primero.getDay() // 0=dom
    const total = ultimo.getDate()
    const items: Array<{ dia: number | null; iso: string | null }> = []
    for (let i = 0; i < offset; i++) {
      items.push({ dia: null, iso: null })
    }
    for (let d = 1; d <= total; d++) {
      const fecha = new Date(cursor.anio, cursor.mes, d)
      items.push({ dia: d, iso: iso(fecha) })
    }
    return items
  }, [cursor])

  function mesAnterior() {
    setCursor((c) => {
      if (c.mes === 0) return { anio: c.anio - 1, mes: 11 }
      return { anio: c.anio, mes: c.mes - 1 }
    })
  }

  function mesSiguiente() {
    setCursor((c) => {
      if (c.mes === 11) return { anio: c.anio + 1, mes: 0 }
      return { anio: c.anio, mes: c.mes + 1 }
    })
  }

  const hoyIso = iso(hoy)

  return (
    <MarcoPagina titulo="Calendario">
      <Block strong inset className="!my-3">
        <p className="text-[13px] opacity-70">
          Los días marcados son los que tu entrenador programó para cumplir el plan. Tocá uno para
          cargar kg.
        </p>
      </Block>

      <Block className="flex items-center justify-between gap-2">
        <Button small rounded tonal onClick={mesAnterior}>
          ‹
        </Button>
        <div className="text-[15px] font-semibold">
          {NOMBRES_MES[cursor.mes]} {cursor.anio}
        </div>
        <Button small rounded tonal onClick={mesSiguiente}>
          ›
        </Button>
      </Block>

      {error && (
        <Block>
          <p className="text-red-500">{error}</p>
        </Block>
      )}

      {cargando ? (
        <Block className="text-center py-6">
          <Preloader />
        </Block>
      ) : (
        <Block strong inset>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] opacity-60 mb-2">
            {DOW.map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {celdas.map((c, i) => {
              if (c.dia == null || !c.iso) {
                return <div key={`e-${i}`} className="aspect-square" />
              }
              const programado = fechasPlan.has(c.iso)
              const conCarga = fechasConCarga.has(c.iso)
              const esHoy = c.iso === hoyIso
              return (
                <button
                  key={c.iso}
                  type="button"
                  disabled={!programado}
                  onClick={() =>
                    navegar(`/personalizado/mi-plan?fecha=${encodeURIComponent(c.iso!)}`)
                  }
                  className={[
                    'aspect-square rounded-lg text-[13px] transition-colors',
                    esHoy ? 'ring-1 ring-[var(--acento)]' : '',
                    programado && conCarga
                      ? 'bg-[var(--acento)] text-white font-semibold'
                      : programado
                        ? 'bg-[var(--acento-suave)] text-[var(--texto)] font-medium'
                        : 'opacity-40',
                    programado ? 'cursor-pointer' : 'cursor-default',
                  ].join(' ')}
                  title={
                    programado
                      ? conCarga
                        ? 'Día de plan · ya cargaste'
                        : 'Día de plan · tocar para cargar'
                      : undefined
                  }
                >
                  {c.dia}
                </button>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-3 mt-4 text-[12px] opacity-70">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[var(--acento-suave)]" /> Día de plan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[var(--acento)]" /> Con carga
            </span>
          </div>
        </Block>
      )}
    </MarcoPagina>
  )
}
