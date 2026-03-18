'use client'

import { X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface StudentBadgeProps {
  name: string
  email: string
  onRemove?: () => void
  variant?: 'default' | 'compact'
}

export default function StudentBadge({
  name,
  email,
  onRemove,
  variant = 'default',
}: StudentBadgeProps) {
  if (variant === 'compact') {
    return (
      <Badge
        title={email}
        variant="secondary"
        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs"
      >
        {name}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${name}`}
            className={cn(
              'ml-0.5 rounded-full p-0.5 transition-colors',
              'text-muted-foreground hover:bg-background/50 hover:text-foreground',
            )}
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        )}
      </Badge>
    )
  }

  // default variant — shows name + email
  return (
    <Badge
      variant="outline"
      className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm"
    >
      <span className="font-medium">{name}</span>
      <span className="text-muted-foreground">{email}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className={cn(
            'ml-0.5 rounded-full p-0.5 transition-colors',
            'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </Badge>
  )
}
