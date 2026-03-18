'use client'

import { useRef, useState } from 'react'
import { useAppState } from '@/app/lib/state'
import { parseStudentCsv } from '@/app/lib/csv'
import { savePdf, deletePdf } from '@/app/lib/db'
import type { PdfFile } from '@/app/lib/types'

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
      // Reset input so re-uploading same file triggers onChange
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
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-base font-semibold text-gray-900">Student Roster CSV</h2>
        <p className="mb-4 text-sm text-gray-500">
          Upload a CSV with columns <code className="rounded bg-gray-100 px-1 py-0.5 font-mono text-xs">name</code> and{' '}
          <code className="rounded bg-gray-100 px-1 py-0.5 font-mono text-xs">email</code>.
        </p>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 transition hover:border-blue-400 hover:bg-blue-50">
          <svg className="mb-2 h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
          <span className="text-sm font-medium text-gray-600">
            {csvLoading ? 'Parsing…' : 'Click to upload CSV'}
          </span>
          <span className="mt-1 text-xs text-gray-400">or drag and drop</span>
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
          <p className="mt-3 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{csvError}</p>
        )}

        {students.length > 0 && !csvError && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2.5">
            <svg className="h-4 w-4 flex-shrink-0 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
            </svg>
            <p className="text-sm font-medium text-green-700">
              {students.length} student{students.length !== 1 ? 's' : ''} loaded
            </p>
          </div>
        )}
      </section>

      {/* Upload PDFs */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-base font-semibold text-gray-900">PDF Files</h2>
        <p className="mb-4 text-sm text-gray-500">
          Upload one or more PDFs to distribute. You can assign them to specific students in the next step.
        </p>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 transition hover:border-blue-400 hover:bg-blue-50">
          <svg className="mb-2 h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
          </svg>
          <span className="text-sm font-medium text-gray-600">
            {pdfLoading ? 'Uploading…' : 'Click to upload PDFs'}
          </span>
          <span className="mt-1 text-xs text-gray-400">Multiple files allowed</span>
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
          <p className="mt-3 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{pdfError}</p>
        )}

        {pdfs.length > 0 && (
          <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
            {pdfs.map((pdf) => (
              <li key={pdf.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <svg className="h-5 w-5 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm4.24 16L12 15.45 7.77 18l1.12-4.81-3.73-3.23 4.92-.42L12 5l1.92 4.53 4.92.42-3.73 3.23L16.23 18z" />
                  </svg>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-800">{pdf.filename}</p>
                    <p className="text-xs text-gray-400">{formatBytes(pdf.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemovePdf(pdf.id)}
                  className="ml-4 flex-shrink-0 rounded-md p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label={`Remove ${pdf.filename}`}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Footer */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setStep(2)}
          disabled={!canContinue}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
