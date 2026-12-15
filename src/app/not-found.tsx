import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="eyebrow">Ошибка 404</p>
      <h1 className="text-primary mt-3 font-serif text-5xl font-semibold">
        Такой страницы нет
      </h1>
      <p className="text-muted mt-4 font-serif text-xl italic">
        «Вы будете смеяться, но её таки нет».
      </p>
      <p className="text-faint mt-1 text-xs">(учебная стилизация)</p>
      <Link
        href="/"
        className={buttonVariants({ size: 'lg', className: 'mt-8' })}
      >
        На главную
      </Link>
    </div>
  )
}
