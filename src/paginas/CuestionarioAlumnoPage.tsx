import { Block, Button, List, ListInput, ListItem, Preloader, Toggle } from 'konsta/react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, ApiError, mensajeApi } from '../api/cliente'
import { NombreAtleta, textoAtleta } from '../componentes/NombreAtleta'
import type { AtletaDto } from '../tipos/api'
import { MarcoPagina } from '../ui/MarcoPagina'
import {
  PREGUNTAS_SI_NO,
  cuestionarioEstaCompleto,
  cuestionarioVacio,
  parsearCuestionario,
  type CuestionarioAlumno,
  type ValorSiNo,
} from './cuestionarioAlumno'

export function CuestionarioAlumnoPage() {
  const { id } = useParams()
  const vistaPrevia = id === 'vista'
  const alumnoId = Number(id)
  const navegar = useNavigate()

  const [alumno, setAlumno] = useState<AtletaDto | null>(null)
  const [datos, setDatos] = useState<CuestionarioAlumno>(cuestionarioVacio())
  const [marcarCompleto, setMarcarCompleto] = useState(false)
  const [cargando, setCargando] = useState(!vistaPrevia)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    if (vistaPrevia || !Number.isFinite(alumnoId)) {
      setCargando(false)
      return
    }
    setCargando(true)
    setError(null)
    try {
      const a = await api.get<AtletaDto>(`/api/atletas/${alumnoId}`)
      setAlumno(a)
      const c = parsearCuestionario(a.cuestionarioJson)
      setDatos(c)
      setMarcarCompleto(a.cuestionarioCompleto ?? cuestionarioEstaCompleto(c))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo cargar el alumno.')
    } finally {
      setCargando(false)
    }
  }, [alumnoId, vistaPrevia])

  useEffect(() => {
    void cargar()
  }, [cargar])

  function setSiNo(id: (typeof PREGUNTAS_SI_NO)[number]['id'], valor: ValorSiNo) {
    setDatos((prev) => ({
      ...prev,
      respuestas: {
        ...prev.respuestas,
        [id]: { ...prev.respuestas[id], valor },
      },
    }))
  }

  function setDetalle(id: (typeof PREGUNTAS_SI_NO)[number]['id'], detalle: string) {
    setDatos((prev) => ({
      ...prev,
      respuestas: {
        ...prev.respuestas,
        [id]: { ...prev.respuestas[id], detalle },
      },
    }))
  }

  async function guardar(completo: boolean) {
    if (vistaPrevia) {
      setAviso('Esto es solo una vista previa. Guardá un alumno para completar el cuestionario real.')
      return
    }
    setOcupado(true)
    setError(null)
    setAviso(null)
    try {
      const actualizado = await api.put<AtletaDto>(`/api/atletas/${alumnoId}/cuestionario`, {
        cuestionarioJson: JSON.stringify(datos),
        completo,
      })
      setAlumno(actualizado)
      setMarcarCompleto(actualizado.cuestionarioCompleto)
      setAviso(
        completo
          ? 'Cuestionario guardado y marcado como completo.'
          : 'Borrador guardado. Podés seguir completándolo después.',
      )
    } catch (e) {
      setError(mensajeApi(e, 'No se pudo guardar el cuestionario.'))
    } finally {
      setOcupado(false)
    }
  }

  if (cargando) {
    return (
      <MarcoPagina titulo="Cuestionario" atras="/atletas">
        <Block className="text-center py-8">
          <Preloader />
        </Block>
      </MarcoPagina>
    )
  }

  if (!vistaPrevia && !alumno) {
    return (
      <MarcoPagina titulo="Cuestionario" atras="/atletas">
        <Block>
          <p className="text-red-500">{error ?? 'Alumno no encontrado.'}</p>
        </Block>
      </MarcoPagina>
    )
  }

  return (
    <MarcoPagina
      titulo="Cuestionario de ingreso"
      atras="/atletas"
      right={
        <Button inline small rounded tonal onClick={() => navegar('/atletas')}>
          Volver
        </Button>
      }
    >
      <Block strong inset className="!my-3">
        <div className="text-[15px] font-semibold">
          {vistaPrevia ? (
            'Vista previa'
          ) : (
            <NombreAtleta
              nombre={textoAtleta(alumno!.apellido, alumno!.nombre)}
              color={alumno!.color}
            />
          )}
        </div>
        <p className="text-[13px] opacity-60 mt-1">
          Preguntas de salud y antecedentes para conocer al alumno antes de entrenar.
          Podés guardarlo incompleto y terminarlo después.
        </p>
        {vistaPrevia ? (
          <p className="text-[12px] mt-2 text-amber-400">
            Vista previa: no se guarda. Para usarlo de verdad, creá el alumno y abrí el cuestionario desde su ficha.
          </p>
        ) : (
          <p className="text-[12px] mt-2 opacity-70">
            Estado:{' '}
            {alumno!.cuestionarioCompleto ? (
              <span className="text-green-500">completo</span>
            ) : alumno!.cuestionarioJson ? (
              <span className="text-amber-400">borrador</span>
            ) : (
              <span className="opacity-60">sin empezar</span>
            )}
          </p>
        )}
      </Block>

      {PREGUNTAS_SI_NO.map((p) => {
        const r = datos.respuestas[p.id]
        return (
          <Block key={p.id} strong inset className="!my-2">
            <p className="text-[14px] font-medium mb-2">{p.titulo}</p>
            {p.ayuda && <p className="text-[12px] opacity-55 mb-2">{p.ayuda}</p>}
            <div className="flex gap-2 mb-2">
              <Button
                type="button"
                small
                rounded
                tonal={r.valor !== 'si'}
                onClick={() => setSiNo(p.id, 'si')}
              >
                Sí
              </Button>
              <Button
                type="button"
                small
                rounded
                tonal={r.valor !== 'no'}
                onClick={() => setSiNo(p.id, 'no')}
              >
                No
              </Button>
            </div>
            {(r.valor === 'si' || r.detalle) && (
              <List strong inset className="!mx-0 !my-0">
                <ListInput
                  label="Detalle"
                  type="textarea"
                  placeholder={p.placeholderDetalle ?? 'Detalle…'}
                  value={r.detalle}
                  onChange={(e) =>
                    setDetalle(p.id, (e.target as HTMLTextAreaElement).value)
                  }
                />
              </List>
            )}
          </Block>
        )
      })}

      <List strong inset>
        <ListInput
          label="Objetivo principal"
          type="textarea"
          placeholder="Bajar de peso, fuerza, salud, deporte…"
          value={datos.respuestas.objetivo}
          onChange={(e) =>
            setDatos((prev) => ({
              ...prev,
              respuestas: {
                ...prev.respuestas,
                objetivo: (e.target as HTMLTextAreaElement).value,
              },
            }))
          }
        />
        <ListInput
          label="Actividad física actual"
          type="textarea"
          placeholder="Sedentario, camina, entrena 2x semana…"
          value={datos.respuestas.actividadActual}
          onChange={(e) =>
            setDatos((prev) => ({
              ...prev,
              respuestas: {
                ...prev.respuestas,
                actividadActual: (e.target as HTMLTextAreaElement).value,
              },
            }))
          }
        />
        <ListInput
          label="Algo más que el entrenador deba saber"
          type="textarea"
          placeholder="Horarios, preferencias, miedos, lesiones viejas…"
          value={datos.respuestas.notas}
          onChange={(e) =>
            setDatos((prev) => ({
              ...prev,
              respuestas: {
                ...prev.respuestas,
                notas: (e.target as HTMLTextAreaElement).value,
              },
            }))
          }
        />
        <ListItem
          title="Marcar como completo"
          text="Solo si ya respondió todas las preguntas de Sí/No."
          after={
            <Toggle
              checked={marcarCompleto}
              onChange={(e) => setMarcarCompleto(e.target.checked)}
            />
          }
        />
      </List>

      {(error || aviso) && (
        <Block>
          {error && <p className="text-red-500">{error}</p>}
          {aviso && <p className="text-green-500">{aviso}</p>}
        </Block>
      )}

      <Block className="flex flex-wrap gap-2 justify-end">
        <Button
          type="button"
          inline
          rounded
          tonal
          disabled={ocupado}
          onClick={() => void guardar(false)}
        >
          Guardar borrador
        </Button>
        <Button
          type="button"
          inline
          rounded
          disabled={ocupado}
          onClick={() => void guardar(marcarCompleto || cuestionarioEstaCompleto(datos))}
        >
          {ocupado ? 'Guardando…' : 'Guardar cuestionario'}
        </Button>
      </Block>
    </MarcoPagina>
  )
}
