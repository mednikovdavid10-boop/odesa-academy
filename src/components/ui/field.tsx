import * as React from 'react'
import { cn } from '@/utils/tailwind'

const base =
  'w-full rounded-md border border-line-strong bg-surface px-3.5 text-ink placeholder:text-faint transition-colors focus:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:opacity-50'

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(base, 'h-12', className)} {...props} />
))
Input.displayName = 'Input'

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(base, 'min-h-28 resize-y py-3 leading-relaxed', className)}
    {...props}
  />
))
Textarea.displayName = 'Textarea'
