import { cn } from '../../utils/cn'

function Container({ children, className = '' }) {
  return <div className={cn('mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8', className)}>{children}</div>
}

export default Container
