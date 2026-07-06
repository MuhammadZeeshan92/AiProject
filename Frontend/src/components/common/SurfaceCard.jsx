import { cn } from '../../utils/cn'

function SurfaceCard({ children, className = '' }) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-border bg-panel shadow-[0_8px_24px_rgba(15,23,42,0.04)]',
        className,
      )}
    >
      {children}
    </section>
  )
}

export default SurfaceCard
