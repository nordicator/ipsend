'use client'

import { useRef, useState, type DragEvent, type ChangeEvent } from 'react'
import { Upload } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface FileDropzoneProps {
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
  label: string
  className?: string
}

export default function FileDropzone({
  accept,
  multiple = false,
  onFiles,
  label,
  className = '',
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) onFiles(files)
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length > 0) onFiles(files)
    // Reset so the same file can be picked again if needed.
    e.target.value = ''
  }

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'cursor-pointer select-none border-2 border-dashed transition-colors',
        'flex flex-col items-center justify-center gap-3 px-6 py-8 text-center',
        isDragging
          ? 'border-primary bg-primary/5 text-primary'
          : 'border-border bg-muted/30 text-muted-foreground hover:border-primary/50 hover:bg-muted/50',
        className,
      )}
    >
      <Upload
        className={cn('size-8 shrink-0 opacity-60', isDragging && 'opacity-100')}
        aria-hidden="true"
      />

      <span className="text-sm font-medium">{label}</span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="pointer-events-none"
        tabIndex={-1}
        aria-hidden="true"
      >
        Click to browse
      </Button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="sr-only"
        tabIndex={-1}
      />
    </Card>
  )
}
