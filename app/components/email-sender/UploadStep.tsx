'use client'

import { useState } from 'react'
import { useAppState } from '@/app/lib/state'
import { parseStudentCsv } from '@/app/lib/csv'
import { savePdf, deletePdf } from '@/app/lib/db'
import type { PdfFile } from '@/app/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import FileDropzone from '@/app/components/ui/FileDropzone'
import { FileText, X, CheckCircle2, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function UploadStep() {
  const { students, pdfs, setStudents, setPdfs, setStep } = useAppState()

  const [csvError, setCsvError] = useState<string | null>(null)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [showStudentPreview, setShowStudentPreview] = useState(false)

  async function handleCsvFiles(files: File[]) {
    const file = files.find((f) => f.name.toLowerCase().endsWith('.csv'))
    if (!file) { setCsvError('Please provide a CSV file.'); return }
    setCsvError(null)
    try {
      const parsed = await parseStudentCsv(file)
      setStudents(parsed)
    } catch (err) {
      setCsvError(err instanceof Error ? err.message : 'Failed to parse CSV.')
    }
  }

  async function handlePdfFiles(files: File[]) {
    const pdfFiles = files.filter((f) => f.name.toLowerCase().endsWith('.pdf'))
    if (pdfFiles.length === 0) { setPdfError('Please provide PDF files.'); return }
    setPdfError(null)
    try {
      const newPdfs: PdfFile[] = []
      for (const file of pdfFiles) {
        const id = crypto.randomUUID()
        const buffer = await file.arrayBuffer()
        await savePdf(id, file.name, file.size, buffer)
        newPdfs.push({ id, filename: file.name, size: file.size })
      }
      setPdfs([...pdfs, ...newPdfs])
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Failed to upload PDFs.')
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
          <FileDropzone
            accept=".csv"
            onFiles={handleCsvFiles}
            label="Drop CSV here or click to browse"
          />

          {csvError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{csvError}</AlertDescription>
            </Alert>
          )}

          {students.length > 0 && !csvError && (
            <div className="rounded-lg bg-green-50 px-4 py-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                  <p className="text-sm font-medium text-green-700">
                    {students.length} student{students.length !== 1 ? 's' : ''} loaded
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowStudentPreview((v) => !v)}
                  className="flex items-center gap-1 text-xs font-medium text-green-700 hover:text-green-900"
                >
                  {showStudentPreview ? (
                    <>Hide <ChevronUp className="h-3.5 w-3.5" /></>
                  ) : (
                    <>Preview <ChevronDown className="h-3.5 w-3.5" /></>
                  )}
                </button>
              </div>
              {showStudentPreview && (
                <ul className="mt-3 max-h-48 divide-y divide-green-200 overflow-y-auto rounded-md border border-green-200 bg-white text-sm">
                  {students.map((s) => (
                    <li key={s.email} className="flex items-center justify-between px-3 py-1.5">
                      <span className="font-medium text-gray-800">{s.name}</span>
                      <span className="ml-4 text-gray-500">{s.email}</span>
                    </li>
                  ))}
                </ul>
              )}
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
          <FileDropzone
            accept=".pdf"
            multiple
            onFiles={handlePdfFiles}
            label="Drop PDFs here or click to browse"
          />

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
