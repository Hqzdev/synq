import Image from 'next/image'

import { cn } from '@/lib/utils'

type BrandMarkProps = {
  className?: string
  invertOnDark?: boolean
  priority?: boolean
}

type BrandLogoProps = BrandMarkProps & {
  markClassName?: string
  textClassName?: string
}

export function BrandMark({ className, invertOnDark = true, priority = false }: BrandMarkProps) {
  return (
    <Image
      src="/icon.png"
      width={40}
      height={40}
      alt=""
      aria-hidden="true"
      priority={priority}
      className={cn('shrink-0 object-contain', invertOnDark && 'dark:invert', className)}
    />
  )
}

export function BrandLogo({ className, invertOnDark = true, markClassName, textClassName, priority = false }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-[5px] whitespace-nowrap', className)}>
      <BrandMark className={markClassName} invertOnDark={invertOnDark} priority={priority} />
      <span className={cn('font-sans text-[27px] font-[760] leading-none tracking-[-0.075em]', textClassName)}>
        SYNQ
      </span>
    </span>
  )
}
