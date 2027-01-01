import { BrandLoader } from '@/components/brand/logo'

/**
 * Carga del portal de clientes. Va aquí (y no solo en [lang]/loading.tsx) para que al
 * cambiar de sección se quede la barra lateral y solo el contenido muestre la animación.
 */
export default function ClientLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" aria-busy="true">
      <BrandLoader className="size-16" />
    </div>
  )
}
