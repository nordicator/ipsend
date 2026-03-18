'use client'

import { useRef, useState, type FormEvent } from 'react'
import { parseStudentCsv, generateRosterCsv, getRosterFilename } from '../lib/csv'
import { useAppState } from '../lib/state'
import type { Student } from '../lib/types'
import FileDropzone from './ui/FileDropzone'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isValidEmail(value: string) {
  return value.includes('@')
}

function downloadText(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 text-sm font-semibold tracking-wide text-gray-500 uppercase">
      {children}
    </h2>
  )
}

// ---------------------------------------------------------------------------
// RosterManager
// ---------------------------------------------------------------------------

export default function RosterManager() {
  const { rosterStudents, rosterMeta, setRosterStudents, setRosterMeta } = useAppState()

  // Add-student form state
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [addError, setAddError] = useState('')

  // Import feedback
  const [importError, setImportError] = useState('')
  const [importCount, setImportCount] = useState<number | null>(null)

  // Confirm-clear dialog
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // ------------------------------------------------------------------
  // Class info
  // ------------------------------------------------------------------
  function handleMetaChange(field: keyof typeof rosterMeta, value: string) {
    setRosterMeta({ ...rosterMeta, [field]: value })
  }

  // ------------------------------------------------------------------
  // Add student
  // ------------------------------------------------------------------
  function handleAddStudent(e: FormEvent) {
    e.preventDefault()
    const name = newName.trim()
    const email = newEmail.trim().toLowerCase()

    if (!name) {
      setAddError('Name is required.')
      return
    }
    if (!email || !isValidEmail(email)) {
      setAddError('A valid email address is required.')
      return
    }
    if (rosterStudents.some((s) => s.email === email)) {
      setAddError('A student with this email is already on the roster.')
      return
    }

    setAddError('')
    setRosterStudents([...rosterStudents, { name, email }])
    setNewName('')
    setNewEmail('')
  }

  // ------------------------------------------------------------------
  // Remove student
  // ------------------------------------------------------------------
  function handleRemove(email: string) {
    setRosterStudents(rosterStudents.filter((s) => s.email !== email))
  }

  // ------------------------------------------------------------------
  // Import CSV
  // ------------------------------------------------------------------
  async function handleImportFiles(files: File[]) {
    setImportError('')
    setImportCount(null)

    const csvFile = files.find(
      (f) => f.type === 'text/csv' || f.name.toLowerCase().endsWith('.csv'),
    )
    if (!csvFile) {
      setImportError('Please select a CSV file.')
      return
    }

    try {
      const parsed: Student[] = await parseStudentCsv(csvFile)
      const existing = new Set(rosterStudents.map((s) => s.email))
      const newStudents = parsed.filter((s) => !existing.has(s.email))
      setRosterStudents([...rosterStudents, ...newStudents])
      setImportCount(newStudents.length)
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to parse CSV.')
    }
  }

  // ------------------------------------------------------------------
  // Export CSV
  // ------------------------------------------------------------------
  const canExport =
    rosterStudents.length > 0 &&
    rosterMeta.classCode.trim() !== '' &&
    rosterMeta.year.trim() !== '' &&
    rosterMeta.period.trim() !== ''

  function handleExport() {
    if (!canExport) return
    const csv = generateRosterCsv(rosterStudents, rosterMeta)
    const filename = getRosterFilename(rosterMeta)
    downloadText(csv, filename)
  }

  // ------------------------------------------------------------------
  // Clear roster
  // ------------------------------------------------------------------
  function handleClear() {
    setRosterStudents([])
    setShowClearConfirm(false)
  }

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-6">
      {/* ── Class info ──────────────────────────────────────────────── */}
      <section>
        <SectionHeading>Class Information</SectionHeading>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="classCode">
              Class Code
            </label>
            <input
              id="classCode"
              type="text"
              placeholder="e.g. CS101"
              value={rosterMeta.classCode}
              onChange={(e) => handleMetaChange('classCode', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="year">
              Year
            </label>
            <input
              id="year"
              type="text"
              placeholder="e.g. 2026"
              value={rosterMeta.year}
              onChange={(e) => handleMetaChange('year', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="period">
              Period
            </label>
            <input
              id="period"
              type="text"
              placeholder="e.g. P3"
              value={rosterMeta.period}
              onChange={(e) => handleMetaChange('period', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>
      </section>

      {/* ── Add student ─────────────────────────────────────────────── */}
      <section>
        <SectionHeading>Add Student</SectionHeading>
        <form
          onSubmit={handleAddStudent}
          noValidate
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="studentName">
              Name
            </label>
            <input
              id="studentName"
              type="text"
              placeholder="Full name"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value)
                setAddError('')
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="studentEmail">
              Email
            </label>
            <input
              id="studentEmail"
              type="email"
              placeholder="student@school.edu"
              value={newEmail}
              onChange={(e) => {
                setNewEmail(e.target.value)
                setAddError('')
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 active:bg-blue-800"
          >
            Add
          </button>
        </form>
        {addError && <p className="mt-2 text-sm text-red-600">{addError}</p>}
      </section>

      {/* ── Student table ───────────────────────────────────────────── */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <SectionHeading>
            Roster
            {rosterStudents.length > 0 && (
              <span className="ml-2 font-normal text-gray-400">({rosterStudents.length})</span>
            )}
          </SectionHeading>

          {rosterStudents.length > 0 && !showClearConfirm && (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="text-xs text-red-500 hover:underline"
            >
              Clear roster
            </button>
          )}

          {showClearConfirm && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600">Remove all students?</span>
              <button
                type="button"
                onClick={handleClear}
                className="font-medium text-red-600 hover:underline"
              >
                Yes, clear
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="text-gray-500 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {rosterStudents.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 py-10 text-center text-sm text-gray-400">
            No students yet. Add one above or import a CSV.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="w-12 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {rosterStudents.map((student) => (
                  <tr
                    key={student.email}
                    className="transition-colors hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium text-gray-800">{student.name}</td>
                    <td className="px-4 py-3 text-gray-500">{student.email}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemove(student.email)}
                        aria-label={`Remove ${student.name}`}
                        className="rounded p-1 text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ── Import / Export ─────────────────────────────────────────── */}
      <section>
        <SectionHeading>Import / Export</SectionHeading>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Import */}
          <div className="space-y-2">
            <FileDropzone
              accept=".csv"
              onFiles={handleImportFiles}
              label="Drop CSV here to import students"
            />
            {importError && <p className="text-sm text-red-600">{importError}</p>}
            {importCount !== null && (
              <p className="text-sm text-green-600">
                {importCount === 0
                  ? 'No new students found (all already on roster).'
                  : `Added ${importCount} new student${importCount === 1 ? '' : 's'}.`}
              </p>
            )}
          </div>

          {/* Export */}
          <div className="flex flex-col justify-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              disabled={!canExport}
              className="w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Export Roster CSV
            </button>
            {!canExport && (
              <p className="text-xs text-gray-400">
                Fill in class info and add at least one student to export.
              </p>
            )}
            {canExport && (
              <p className="text-xs text-gray-400">
                Will download as{' '}
                <span className="font-mono">{getRosterFilename(rosterMeta)}</span>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
