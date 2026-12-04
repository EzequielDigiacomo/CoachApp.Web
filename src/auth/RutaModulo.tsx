import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { ModuloApp } from '../tipos/api'
import { useAuth } from './contextoAuth'

/** Exige un módulo activo concreto (SuperAdmin elige; el resto viene del usuario). */
export function RutaModulo({
  modulo,
  children,
}: {
  modulo: ModuloApp
  children: ReactNode
}) {
  const { moduloActivo } = useAuth()

  if (moduloActivo !== modulo) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
