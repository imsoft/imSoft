import { BrandLoader } from '@/components/brand/logo'

/**
 * Mientras el servidor arma una página pública: la animación de carga de la marca
 * (la malla que conecta los puntos), centrada. Ver el manual de marca 2027, "Movimiento".
 */
export default function Loading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center" aria-busy="true">
      <BrandLoader className="size-20" />
    </div>
  )
}
