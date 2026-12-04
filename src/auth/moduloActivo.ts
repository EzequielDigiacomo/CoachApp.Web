import type { ModuloApp, RolUsuario, UsuarioDto } from '../tipos/api'
import {
  esSuperAdmin,
  MODULO_DEPORTIVO,
  MODULO_PERSONALIZADO,
} from '../tipos/api'

export const CLAVE_MODULO_ACTIVO = 'coachapp.moduloActivo'

export function moduloDeUsuario(usuario: UsuarioDto | undefined | null): ModuloApp {
  return usuario?.modulo === MODULO_PERSONALIZADO
    ? MODULO_PERSONALIZADO
    : MODULO_DEPORTIVO
}

export function leerModuloActivo(usuario: UsuarioDto | null | undefined): ModuloApp | null {
  if (!usuario) {
    return null
  }

  if (!esSuperAdmin(usuario.rol)) {
    return moduloDeUsuario(usuario)
  }

  const guardado = sessionStorage.getItem(CLAVE_MODULO_ACTIVO)
  if (guardado === MODULO_PERSONALIZADO || guardado === MODULO_DEPORTIVO) {
    return guardado
  }

  return null
}

export function guardarModuloActivo(modulo: ModuloApp) {
  sessionStorage.setItem(CLAVE_MODULO_ACTIVO, modulo)
}

export function limpiarModuloActivo() {
  sessionStorage.removeItem(CLAVE_MODULO_ACTIVO)
}

export function etiquetaModulo(modulo: ModuloApp): string {
  return modulo === MODULO_PERSONALIZADO
    ? 'Entrenamientos Personalizados'
    : 'Entrenamiento Deportivo'
}

export function puedeElegirModulo(rol: RolUsuario | undefined): boolean {
  return esSuperAdmin(rol)
}
