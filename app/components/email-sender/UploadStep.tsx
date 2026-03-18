'use client'

import { useRef, useState } from 'react'
import { useAppState } from '@/app/lib/state'
import { parseStudentCsv } from '@/app/lib/csv'
import { savePdf, deletePdf } from '@/app/lib/db'
import type { PdfFile } from '@/app/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Upload, FileText, X, CheckCircle2, AlertCircle } from 'lucide-react'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function UploadStep() {
  const { students, pdfs, setStudents, setPdfs, setStep } = useAppState()

  const [csvError, setCsvError] = useState<string | null>(null)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [csvLoading, setCsvLoading] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)

  const csvInputRef = useRef<HTMLInputElement>(null)
  const pdfInputRef = useRef<HTMLInputElement>(null)

  async function handleCsvChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCsvError(null)
    setCsvLoading(true)
    try {
      const parsed = await parseStudentCsv(file)
      setStudents(parsed)
    } catch (err) {
      setCsvError(err instanceof Error ? err.message : 'Failed to parse CSV.')
    } finally {
      setCsvLoading(false)
      if (csvInputRef.current) csvInputRef.current.value = ''
    }
  }

  async function handlePdfChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    setPdfError(null)
    setPdfLoading(true)
    try {
      const newPdfs: PdfFile[] = []
      for (const file of files) {
        const id = crypto.randomUUID()
        const buffer = await file.arrayBuffer()
        await savePdf(id, file.name, file.size, buffer)
        newPdfs.push({ id, filename: file.name, size: file.size })
      }
      setPdfs([...pdfs, ...newPdfs])
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Failed to upload PDFs.')
    } finally {
      setPdfLoading(false)
      if (pdfInputRef.current) pdfInputRef.current.value = ''
    }
  }

  async function handleRemovePdf(id: string) {
    await deletePdf(id).catch(() => {})
    setPdfs(pdfs.filter((p) => p.id !== id))
  }

  const canContinue = students.length > 0 && pdfs.length > 0

  return (
    <div className="space-y-8">
      {/* Upload Student CSV */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Student Roster CSV</CardTitle>
          <CardDescription>
            Upload a CSV with columns{' '}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">name</code> and{' '}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">email</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/30 px-6 py-8 transition hover:border-primary/50 hover:bg-primary/5">
            <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">
              {csvLoading ? 'Parsing…' : 'Click to upload CSV'}
            </span>
            <span className="mt-1 text-xs text-muted-foreground/70">or drag and drop</span>
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={handleCsvChange}
              disabled={csvLoading}
            />
          </label>

          {csvError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{csvError}</AlertDescription>
            </Alert>
          )}

          {students.length > 0 && !csvError && (
            <div className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
              <p className="text-sm font-medium text-green-700">
                {students.length} student{students.length !== 1 ? 's' : ''} loaded
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload PDFs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">PDF Files</CardTitle>
              <CardDescription>
                Upload one or more PDFs to distribute. You can assign them to specific students in the next step.
              </CardDescription>
            </div>
            {pdfs.length > 0 && (
              <Badge variant="secondary">{pdfs.length} PDF{pdfs.length !== 1 ? 's' : ''}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/30 px-6 py-8 transition hover:border-primary/50 hover:bg-primary/5">
            <FileText className="mb-2 h-8 w-8 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">
              {pdfLoading ? 'Uploading…' : 'Click to upload PDFs'}
            </span>
            <span className="mt-1 text-xs text-muted-foreground/70">Multiple files allowed</span>
            <input
              ref={pdfInputRef}
              type="file"
              accept=".pdf"
              multiple
              className="sr-only"
              onChange={handlePdfChange}
              disabled={pdfLoading}
            />
          </label>

          {pdfError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{pdfError}</AlertDescription>
            </Alert>
          )}

          {pdfs.length > 0 && (
            <ul className="divide-y divide-border rounded-lg border bg-background">
              {pdfs.map((pdf) => (
                <li key={pdf.id} className="flex items-center justify-between px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="h-5 w-5 shrink-0 text-red-500" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{pdf.filename}</p>
                      <p className="text-xs text-muted-foreground">{formatBytes(pdf.size)}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemovePdf(pdf.id)}
                    aria-label={`Remove ${pdf.filename}`}
                    className="ml-4 h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => setStep(2)}
          disabled={!canContinue}
        >
          Continue
        </Button>
      </div>
    </div>
  )
}
