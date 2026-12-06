import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeferredValue, useState } from 'react'
import {
  Badge,
  Block,
  BlockTitle,
  Button,
  Link,
  List,
  ListInput,
  ListItem,
  Navbar,
  Page,
  Popup,
  Preloader,
  Toggle,
} from 'konsta/react'
import { useNavigate } from 'react-router-dom'
import { api, mensajeApi } from '../api/cliente'
import { clavesConsulta } from '../api/clavesConsulta'
import { atletasApi } from '../api/entrenamientos'
import { useAuth } from '../auth/contextoAuth'
import { confirmar } from '../componentes/Confirmacion'
import { NombreAtleta, textoAtleta } from '../componentes/NombreAtleta'
import {
  MODULO_DEPORTIVO,
  MODULO_PERSONALIZADO,
  type AtletaDto,
  type CrearAtletaRequest,
  type ModuloApp,
} from '../tipos/api'
import { MarcoPagina } from '../ui/MarcoPagina'

const ATLETA_VACIO: CrearAtletaRequest = {
  nombre: '',
  apellido: '',
  fechaNacimiento: '',
  dni: '',
  club: '',
  email: '',
  telefono: '',
  fechaAlta: hoyIso(),
}

function hoyIso(): string {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${dia}`
}

function esGym(modulo: ModuloApp) {
  return modulo === MODULO_PERSONALIZADO
}

function etiquetaPersona(modulo: ModuloApp, plural = false) {
  if (esGym(modulo)) return plural ? 'Alumnos' : 'Alumno'
  return plural ? 'Atletas' : 'Atleta'
}

function fechaCorta(valor: string | null | undefined): string {
  if (!valor) return '—'
  const d = new Date(valor)
  if (Number.isNaN(d.getTime())) {
    // Puede venir como DateOnly "YYYY-MM-DD"
    const solo = valor.slice(0, 10)
    const [y, m, day] = solo.split('-')
    if (y && m && day) return `${day}/${m}/${y}`
    return valor
  }
  return d.toLocaleDateString('es-AR')
}

function aInputFecha(valor: string | null | undefined): string {
  if (!valor) return hoyIso()
  return valor.slice(0, 10)
}

export function AtletasPage() {
  const consultas = useQueryClient()
  const navegar = useNavigate()
  const { moduloActivo } = useAuth()
  const modulo: ModuloApp = moduloActivo ?? MODULO_DEPORTIVO
  const gym = esGym(modulo)
  const etiqueta = etiquetaPersona(modulo)
  const etiquetaPlural = etiquetaPersona(modulo, true)

  const [busqueda, setBusqueda] = useState('')
  const [incluirInactivos, setIncluirInactivos] = useState(false)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [enEdicion, setEnEdicion] = useState<AtletaDto | null>(null)

  const busquedaDiferida = useDeferredValue(busqueda.trim())

  const listado = useQuery({
    queryKey: clavesConsulta.atletas(busquedaDiferida, incluirInactivos, modulo),
    queryFn: ({ signal }) =>
      atletasApi.listarConFiltros(
        { busqueda: busquedaDiferida || undefined, incluirInactivos, modulo },
        { signal },
      ),
  })

  const personas = listado.data ?? []
  const error = listado.isError
    ? mensajeApi(listado.error, `No se pudieron cargar los ${etiquetaPlural.toLowerCase()}.`)
    : null

  const cambiarEstado = useMutation({
    mutationFn: async (persona: AtletaDto) => {
      if (persona.activo) {
        await api.delete(`/api/atletas/${persona.id}`)
      } else {
        await api.patch<AtletaDto>(`/api/atletas/${persona.id}/estado`, { activo: true })
      }
    },
    onSuccess: async () => {
      await consultas.invalidateQueries({ queryKey: ['atletas'] })
    },
  })

  async function pedirCambioEstado(persona: AtletaDto) {
    const bajando = persona.activo
    const mensaje = bajando
      ? `¿Dar de baja a ${persona.apellido}, ${persona.nombre}? El historial se conserva.`
      : `¿Reactivar a ${persona.apellido}, ${persona.nombre}?`

    if (
      !(await confirmar(mensaje, {
        peligro: bajando,
        aceptar: bajando ? 'Dar de baja' : 'Reactivar',
      }))
    ) {
      return
    }

    try {
      await cambiarEstado.mutateAsync(persona)
    } catch {
      // El error se muestra abajo via cambiarEstado.error
    }
  }

  function guardado(persona: AtletaDto) {
    setMostrarForm(false)
    setEnEdicion(null)
    void consultas.invalidateQueries({ queryKey: ['atletas'] })
    consultas.setQueryData<AtletaDto[]>(
      clavesConsulta.atletas(busquedaDiferida, incluirInactivos, modulo),
      (previos) =>
        [...(previos ?? []).filter((a) => a.id !== persona.id), persona].sort((a, b) =>
          a.apellido.localeCompare(b.apellido),
        ),
    )
  }

  const errorAccion = cambiarEstado.isError
    ? mensajeApi(cambiarEstado.error, `No se pudo cambiar el estado del ${etiqueta.toLowerCase()}.`)
    : null

  return (
    <MarcoPagina
      titulo={etiquetaPlural}
      right={
        <>
          {!gym && (
            <Button inline small rounded tonal onClick={() => navegar('/colores')}>
              Colores
            </Button>
          )}
          <Button inline small rounded onClick={() => setMostrarForm((v) => !v)}>
            {mostrarForm ? 'Cancelar' : `Nuevo ${etiqueta.toLowerCase()}`}
          </Button>
        </>
      }
    >
      {mostrarForm && (
        <FormularioPersona
          modulo={modulo}
          onGuardado={guardado}
          onCancelar={() => setMostrarForm(false)}
        />
      )}

      <List strong inset>
        <ListInput
          label="Buscar"
          type="text"
          placeholder="Nombre, apellido o DNI"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <ListItem
          title="Incluir dados de baja"
          after={
            <Toggle
              checked={incluirInactivos}
              onChange={(e) => setIncluirInactivos(e.target.checked)}
            />
          }
        />
      </List>

      {(error || errorAccion) && (
        <Block>
          <p className="text-red-500">{error ?? errorAccion}</p>
        </Block>
      )}

      {listado.isPending ? (
        <Block className="text-center">
          <Preloader />
        </Block>
      ) : personas.length === 0 ? (
        <Block>
          <p className="opacity-60">
            No hay {etiquetaPlural.toLowerCase()}
            {busqueda ? ' para esa búsqueda' : ' cargados'}.
          </p>
        </Block>
      ) : (
        <List strong inset>
          {personas.map((persona) => {
            const datosBasicos = gym
              ? [
                  `DNI ${persona.dni}`,
                  `${persona.edad} años`,
                  `Alta ${fechaCorta(persona.fechaAlta)}`,
                  persona.cuestionarioCompleto
                    ? 'Cuestionario OK'
                    : persona.cuestionarioJson
                      ? 'Cuestionario borrador'
                      : 'Sin cuestionario',
                ].join(' · ')
              : [
                  `DNI ${persona.dni}`,
                  `${persona.edad} años`,
                  persona.club,
                ]
                  .filter(Boolean)
                  .join(' · ')

            const contacto = [persona.telefono, persona.email].filter(Boolean).join(' · ')
            const categorias = gym ? [] : (persona.categorias ?? [])

            return (
              <ListItem
                key={persona.id}
                className={persona.activo ? undefined : 'opacity-60'}
                title={
                  <NombreAtleta
                    nombre={textoAtleta(persona.apellido, persona.nombre)}
                    color={persona.color}
                  />
                }
                subtitle={datosBasicos}
                text={contacto || undefined}
                after={
                  categorias.length > 0 || !persona.activo ? (
                    <span className="flex flex-wrap gap-1 justify-end">
                      {categorias.map((categoria) => (
                        <Badge key={categoria} colors={{ bg: 'bg-primary' }}>
                          {categoria}
                        </Badge>
                      ))}
                      {!persona.activo && <Badge colors={{ bg: 'bg-red-500' }}>baja</Badge>}
                    </span>
                  ) : undefined
                }
                footer={
                  <div className="flex flex-wrap gap-2 mt-2">
                    {!gym && (
                      <Button
                        type="button"
                        inline
                        small
                        rounded
                        tonal
                        onClick={() => navegar(`/atletas/${persona.id}`)}
                      >
                        Historial
                      </Button>
                    )}
                    {gym && (
                      <>
                        <Button
                          type="button"
                          inline
                          small
                          rounded
                          tonal
                          onClick={() => navegar(`/atletas/${persona.id}/seguimiento`)}
                        >
                          Cargas
                        </Button>
                        <Button
                          type="button"
                          inline
                          small
                          rounded
                          tonal
                          onClick={() =>
                            navegar(`/atletas/${persona.id}/seguimiento?tab=agenda`)
                          }
                        >
                          Agenda
                        </Button>
                        <Button
                          type="button"
                          inline
                          small
                          rounded
                          tonal
                          onClick={() => navegar(`/atletas/${persona.id}/cuestionario`)}
                        >
                          Cuestionario
                        </Button>
                      </>
                    )}
                    <Button
                      type="button"
                      inline
                      small
                      rounded
                      tonal
                      disabled={cambiarEstado.isPending}
                      onClick={() => setEnEdicion(persona)}
                    >
                      Editar
                    </Button>
                    <Button
                      type="button"
                      inline
                      small
                      rounded
                      outline
                      colors={
                        persona.activo
                          ? { outlineBorderIos: 'border-red-500', textIos: 'text-red-500' }
                          : undefined
                      }
                      disabled={cambiarEstado.isPending}
                      onClick={() => void pedirCambioEstado(persona)}
                    >
                      {persona.activo ? 'Dar de baja' : 'Reactivar'}
                    </Button>
                  </div>
                }
              />
            )
          })}
        </List>
      )}

      <Popup opened={enEdicion != null} onBackdropClick={() => setEnEdicion(null)}>
        <Page>
          <Navbar
            title={`Editar ${etiqueta.toLowerCase()}`}
            right={<Link onClick={() => setEnEdicion(null)}>Cerrar</Link>}
          />
          {enEdicion && (
            <div className="mx-auto w-full max-w-2xl px-4">
              <BlockTitle className="!px-0">
                <NombreAtleta
                  nombre={textoAtleta(enEdicion.apellido, enEdicion.nombre)}
                  color={enEdicion.color}
                />
              </BlockTitle>
              <FormularioPersona
                persona={enEdicion}
                modulo={modulo}
                onGuardado={guardado}
                onCancelar={() => setEnEdicion(null)}
              />
            </div>
          )}
        </Page>
      </Popup>
    </MarcoPagina>
  )
}

interface PropsFormulario {
  persona?: AtletaDto
  modulo: ModuloApp
  onGuardado: (persona: AtletaDto) => void
  onCancelar: () => void
}

function FormularioPersona({ persona, modulo, onGuardado, onCancelar }: PropsFormulario) {
  const navegar = useNavigate()
  const gym = esGym(modulo)
  const etiqueta = etiquetaPersona(modulo)

  const [datos, setDatos] = useState<CrearAtletaRequest>(() =>
    persona
      ? {
          nombre: persona.nombre,
          apellido: persona.apellido,
          fechaNacimiento: aInputFecha(persona.fechaNacimiento),
          dni: persona.dni,
          club: persona.club ?? '',
          email: persona.email ?? '',
          telefono: persona.telefono ?? '',
          modulo: persona.modulo ?? modulo,
          fechaAlta: aInputFecha(persona.fechaAlta),
        }
      : { ...ATLETA_VACIO, modulo, fechaAlta: hoyIso() },
  )
  const [error, setError] = useState<string | null>(null)

  const guardarMutacion = useMutation({
    mutationFn: (pedido: CrearAtletaRequest) =>
      persona
        ? api.put<AtletaDto>(`/api/atletas/${persona.id}`, pedido)
        : api.post<AtletaDto>('/api/atletas', { ...pedido, modulo }),
    onSuccess: (guardado) => onGuardado(guardado),
    onError: (e) =>
      setError(mensajeApi(e, `No se pudo guardar el ${etiqueta.toLowerCase()}.`)),
  })

  function campo<C extends keyof CrearAtletaRequest>(nombre: C) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setDatos((previos) => ({ ...previos, [nombre]: e.target.value }))
  }

  function guardar(evento: React.FormEvent) {
    evento.preventDefault()
    setError(null)
    guardarMutacion.mutate(normalizar(datos, gym, modulo))
  }

  return (
    <form onSubmit={guardar} className="mx-auto w-full max-w-2xl px-1">
      <div className="rounded-2xl border border-[var(--borde)] bg-[var(--superficie)] overflow-hidden">
        <div className="grid md:grid-cols-2 md:divide-x divide-y md:divide-y-0 divide-[var(--borde)]">
          <div className="flex flex-col divide-y divide-[var(--borde)] self-start w-full">
            <CampoForm label="Nombre" required>
              <input
                className="campo-persona"
                type="text"
                value={datos.nombre}
                onChange={campo('nombre')}
                required
              />
            </CampoForm>
            <CampoForm label="Apellido" required>
              <input
                className="campo-persona"
                type="text"
                value={datos.apellido}
                onChange={campo('apellido')}
                required
              />
            </CampoForm>
            <CampoForm label="Fecha de nacimiento" required>
              <input
                className="campo-persona"
                type="date"
                value={datos.fechaNacimiento}
                onChange={campo('fechaNacimiento')}
                required
              />
            </CampoForm>
            <CampoForm label="DNI" required>
              <input
                className="campo-persona"
                type="text"
                value={datos.dni}
                onChange={campo('dni')}
                required
              />
            </CampoForm>
          </div>
          <div className="flex flex-col divide-y divide-[var(--borde)] self-start w-full">
            {gym ? (
              <CampoForm label="Fecha de alta" required>
                <input
                  className="campo-persona"
                  type="date"
                  value={datos.fechaAlta ?? hoyIso()}
                  onChange={campo('fechaAlta')}
                  required
                />
              </CampoForm>
            ) : (
              <CampoForm label="Club">
                <input
                  className="campo-persona"
                  type="text"
                  value={datos.club ?? ''}
                  onChange={campo('club')}
                />
              </CampoForm>
            )}
            <CampoForm label="Email">
              <input
                className="campo-persona"
                type="email"
                value={datos.email ?? ''}
                onChange={campo('email')}
              />
            </CampoForm>
            <CampoForm label="Teléfono">
              <input
                className="campo-persona"
                type="tel"
                value={datos.telefono ?? ''}
                onChange={campo('telefono')}
              />
            </CampoForm>
            {gym ? (
              <CampoForm label="Cuestionario">
                {persona ? (
                  <button
                    type="button"
                    className="text-left text-[var(--acento)] font-medium py-0.5"
                    onClick={() => navegar(`/atletas/${persona.id}/cuestionario`)}
                  >
                    {persona.cuestionarioCompleto
                      ? 'Ver / editar cuestionario (completo)'
                      : persona.cuestionarioJson
                        ? 'Continuar cuestionario (borrador)'
                        : 'Abrir cuestionario de ingreso'}
                  </button>
                ) : (
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      className="text-left text-[var(--acento)] font-medium py-0.5"
                      onClick={() => navegar('/atletas/vista/cuestionario')}
                    >
                      Ver vista previa del cuestionario
                    </button>
                    <span className="text-[12px] opacity-55">
                      Para guardarlo, primero creá el alumno. Se puede dejar incompleto.
                    </span>
                  </div>
                )}
              </CampoForm>
            ) : (
              <CampoForm label="Fecha de alta">
                <input
                  className="campo-persona"
                  type="date"
                  value={datos.fechaAlta ?? hoyIso()}
                  onChange={campo('fechaAlta')}
                />
              </CampoForm>
            )}
          </div>
        </div>
      </div>

      {error && (
        <Block className="!mt-2 !px-0">
          <p className="text-red-500">{error}</p>
        </Block>
      )}

      <Block className="flex gap-2 justify-end !mt-4 !px-0">
        <Button type="button" inline rounded clear onClick={onCancelar}>
          Cancelar
        </Button>
        <Button type="submit" inline rounded disabled={guardarMutacion.isPending}>
          {guardarMutacion.isPending
            ? 'Guardando…'
            : persona
              ? 'Guardar cambios'
              : `Guardar ${etiqueta.toLowerCase()}`}
        </Button>
      </Block>
    </form>
  )
}

function CampoForm({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1 px-4 py-3">
      <span className="text-[12px] opacity-60">
        {label}
        {required ? ' *' : ''}
      </span>
      {children}
    </label>
  )
}

function normalizar(
  datos: CrearAtletaRequest,
  gym: boolean,
  modulo: ModuloApp,
): CrearAtletaRequest {
  return {
    ...datos,
    modulo,
    club: gym ? null : textoOpcional(datos.club),
    email: textoOpcional(datos.email),
    telefono: textoOpcional(datos.telefono),
    fechaAlta: datos.fechaAlta?.trim() || hoyIso(),
  }
}

function textoOpcional(valor: string | null | undefined): string | null {
  const limpio = valor?.trim()
  return limpio ? limpio : null
}
