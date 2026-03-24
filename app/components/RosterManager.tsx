'use client'

import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Download, Trash2, Plus, X, Users, Pencil, Check } from 'lucide-react'
import { parseStudentCsv, generateRosterCsv, getRosterFilename } from '../lib/csv'
import { useAppState } from '../lib/state'
import type { Student } from '../lib/types'
import FileDropzone from './ui/FileDropzone'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'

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

  // Inline edit state
  const [editingEmail, setEditingEmail] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editEmailVal, setEditEmailVal] = useState('')
  const [editError, setEditError] = useState('')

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
  // Inline edit
  // ------------------------------------------------------------------
  function startEdit(student: Student) {
    setEditingEmail(student.email)
    setEditName(student.name)
    setEditEmailVal(student.email)
    setEditError('')
  }

  function commitEdit() {
    if (!editingEmail) return
    const name = editName.trim()
    const email = editEmailVal.trim().toLowerCase()
    if (!name) { setEditError('Name is required.'); return }
    if (!email || !isValidEmail(email)) { setEditError('Valid email required.'); return }
    if (email !== editingEmail && rosterStudents.some((s) => s.email === email)) {
      setEditError('A student with this email already exists.')
      return
    }
    setRosterStudents(rosterStudents.map((s) => s.email === editingEmail ? { name, email } : s))
    setEditingEmail(null)
    setEditError('')
  }

  function cancelEdit() {
    setEditingEmail(null)
    setEditError('')
  }

  function handleEditKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') { e.preventDefault(); commitEdit() }
    if (e.key === 'Escape') cancelEdit()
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

    // Autofill class info from filename pattern: {ClassCode}_{Year}_{Period}.csv
    const baseName = csvFile.name.replace(/\.csv$/i, '')
    const parts = baseName.split('_')
    if (parts.length >= 3) {
      const period = parts[parts.length - 1]
      const year = parts[parts.length - 2]
      const classCode = parts.slice(0, parts.length - 2).join('_')
      if (classCode && year && period) {
        setRosterMeta({ classCode, year, period })
      }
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
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">

      {/* ── Class Information ──────────────────────────────────────── */}
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base font-semibold">Class Information</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="classCode">Class Code</Label>
              <Input
                id="classCode"
                type="text"
                placeholder="e.g. CS101"
                value={rosterMeta.classCode}
                onChange={(e) => handleMetaChange('classCode', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                type="text"
                placeholder="e.g. 2026"
                value={rosterMeta.year}
                onChange={(e) => handleMetaChange('year', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="period">Period</Label>
              <Input
                id="period"
                type="text"
                placeholder="e.g. P3"
                value={rosterMeta.period}
                onChange={(e) => handleMetaChange('period', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Add Student ────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base font-semibold">Add Student</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <form
            onSubmit={handleAddStudent}
            noValidate
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="studentName">Name</Label>
              <Input
                id="studentName"
                type="text"
                placeholder="Full name"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value)
                  setAddError('')
                }}
              />
            </div>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="studentEmail">Email</Label>
              <Input
                id="studentEmail"
                type="email"
                placeholder="student@school.edu"
                value={newEmail}
                onChange={(e) => {
                  setNewEmail(e.target.value)
                  setAddError('')
                }}
              />
            </div>
            <Button type="submit" className="shrink-0 gap-1.5">
              <Plus className="size-4" aria-hidden="true" />
              Add
            </Button>
          </form>
          {addError && (
            <p className="mt-2 text-sm text-destructive">{addError}</p>
          )}
        </CardContent>
      </Card>

      {/* ── Roster ─────────────────────────────────────────────────── */}
      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" aria-hidden="true" />
              <CardTitle className="text-base font-semibold">Roster</CardTitle>
              {rosterStudents.length > 0 && (
                <Badge variant="secondary">{rosterStudents.length}</Badge>
              )}
            </div>
            {rosterStudents.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowClearConfirm(true)}
                className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Clear roster
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {rosterStudents.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center text-sm text-muted-foreground">
              <Users className="size-8 opacity-30" aria-hidden="true" />
              <p>No students yet. Add one above or import a CSV.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="px-4 text-xs font-semibold uppercase tracking-wide">
                    Name
                  </TableHead>
                  <TableHead className="px-4 text-xs font-semibold uppercase tracking-wide">
                    Email
                  </TableHead>
                  <TableHead className="w-20 px-4" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rosterStudents.map((student) => {
                  const isEditing = editingEmail === student.email
                  return (
                    <TableRow key={student.email}>
                      <TableCell className="px-4">
                        {isEditing ? (
                          <Input
                            autoFocus
                            value={editName}
                            onChange={(e) => { setEditName(e.target.value); setEditError('') }}
                            onKeyDown={handleEditKeyDown}
                            className="h-7 text-sm"
                          />
                        ) : (
                          <span className="font-medium">{student.name}</span>
                        )}
                      </TableCell>
                      <TableCell className="px-4">
                        {isEditing ? (
                          <div className="space-y-1">
                            <Input
                              type="email"
                              value={editEmailVal}
                              onChange={(e) => { setEditEmailVal(e.target.value); setEditError('') }}
                              onKeyDown={handleEditKeyDown}
                              className="h-7 text-sm"
                            />
                            {editError && (
                              <p className="text-xs text-destructive">{editError}</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">{student.email}</span>
                        )}
                      </TableCell>
                      <TableCell className="px-4 text-right">
                        {isEditing ? (
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={commitEdit}
                              aria-label="Save changes"
                              className="text-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-950"
                            >
                              <Check className="size-4" aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={cancelEdit}
                              aria-label="Cancel edit"
                              className="text-muted-foreground hover:bg-muted"
                            >
                              <X className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => startEdit(student)}
                              aria-label={`Edit ${student.name}`}
                              className="text-muted-foreground hover:bg-muted"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleRemove(student.email)}
                              aria-label={`Remove ${student.name}`}
                              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            >
                              <X className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── Import / Export ────────────────────────────────────────── */}
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base font-semibold">Import / Export</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Import */}
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Import
              </p>
              <FileDropzone
                accept=".csv"
                onFiles={handleImportFiles}
                label="Drop CSV here to import students"
              />
              {importError && (
                <p className="text-sm text-destructive">{importError}</p>
              )}
              {importCount !== null && (
                <p className="text-sm text-green-600 dark:text-green-400">
                  {importCount === 0
                    ? 'No new students found (all already on roster).'
                    : `Added ${importCount} new student${importCount === 1 ? '' : 's'}.`}
                </p>
              )}
            </div>

            {/* Separator on mobile */}
            <div className="sm:hidden">
              <Separator />
            </div>

            {/* Export */}
            <div className="flex flex-col justify-center gap-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Export
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleExport}
                disabled={!canExport}
                className="w-full gap-2"
              >
                <Download className="size-4" aria-hidden="true" />
                Export Roster CSV
              </Button>
              {!canExport && (
                <p className="text-xs text-muted-foreground">
                  Fill in class info and add at least one student to export.
                </p>
              )}
              {canExport && (
                <p className="text-xs text-muted-foreground">
                  Will download as{' '}
                  <span className="font-mono">{getRosterFilename(rosterMeta)}</span>
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Clear Roster Confirmation Dialog ───────────────────────── */}
      <Dialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Clear roster?</DialogTitle>
            <DialogDescription>
              This will remove all {rosterStudents.length} student
              {rosterStudents.length === 1 ? '' : 's'} from the roster. This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowClearConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleClear}
              className="gap-1.5"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Yes, clear roster
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
