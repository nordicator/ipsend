'use client'

import { useEffect, useRef, useState } from 'react'
import { getPdf } from '@/app/lib/db'
import { useAppState } from '@/app/lib/state'
import type { Assignment, Student } from '@/app/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft, ChevronRight, FileText, Loader2, X } from 'lucide-react'

function StudentBadge({
  student,
  onRemove,
}: {
  student: Student
  onRemove: () => void
}) {
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-primary/10 pl-3 pr-1.5 py-1">
      <span className="text-xs font-medium text-primary">{student.name}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        aria-label={`Remove ${student.name}`}
        className="h-5 w-5 rounded-full text-primary/60 hover:bg-primary/20 hover:text-primary"
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  )
}

function StudentSelector({
  students,
  assignedEmails,
  onAdd,
}: {
  students: Student[]
  assignedEmails: Set<string>
  onAdd: (student: Student) => void
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const filtered = students.filter((s) => {
    if (assignedEmails.has(s.email)) return false
    const q = query.toLowerCase()
    return s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
  })

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSelect(student: Student) {
    onAdd(student)
    setQuery('')
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <Input
        type="text"
        value={query}
        placeholder="Search students by name or email…"
        onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-52 w-full overflow-auto rounded-lg border border-border bg-background py-1 shadow-lg">
          {filtered.map((s) => (
            <li key={s.email}>
              <button
                type="button"
                className="flex w-full flex-col px-3 py-2 text-left transition hover:bg-accent"
                onMouseDown={(e) => { e.preventDefault(); handleSelect(s) }}
              >
                <span className="text-sm font-medium">{s.name}</span>
                <span className="text-xs text-muted-foreground">{s.email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && query.length > 0 && filtered.length === 0 && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-muted-foreground shadow-lg">
          No matching students
        </div>
      )}
    </div>
  )
}

function PdfPreview({ pdfId }: { pdfId: string }) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const prevUrlRef = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setBlobUrl(null)

    getPdf(pdfId).then((data) => {
      if (cancelled || !data) return
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }))
      // revoke previous blob url
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current)
      prevUrlRef.current = url
      setBlobUrl(url)
      setLoading(false)
    })

    return () => { cancelled = true }
  }, [pdfId])

  // revoke on unmount
  useEffect(() => {
    return () => { if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current) }
  }, [])

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <iframe
      src={blobUrl ?? ''}
      className="h-full w-full rounded-none border-0"
      title="PDF preview"
    />
  )
}

export default function AssignStep() {
  const { students, pdfs, assignments, setAssignments, setStep } = useAppState()
  const [currentIndex, setCurrentIndex] = useState(0)

  const [localAssignments, setLocalAssignments] = useState<Assignment[]>(() =>
    pdfs.map((pdf) => {
      const existing = assignments.find((a) => a.pdfId === pdf.id)
      return existing ?? { pdfId: pdf.id, students: [] }
    })
  )

  useEffect(() => {
    setAssignments(localAssignments)
  }, [localAssignments, setAssignments])

  function getAssignment(pdfId: string): Assignment {
    return localAssignments.find((a) => a.pdfId === pdfId) ?? { pdfId, students: [] }
  }

  function updateAssignment(updated: Assignment) {
    setLocalAssignments((prev) => prev.map((a) => (a.pdfId === updated.pdfId ? updated : a)))
  }

  function addStudent(pdfId: string, student: Student) {
    const assignment = getAssignment(pdfId)
    if (assignment.students.some((s) => s.studentEmail === student.email)) return
    updateAssignment({ ...assignment, students: [...assignment.students, { studentEmail: student.email, note: '' }] })
  }

  function removeStudent(pdfId: string, email: string) {
    const assignment = getAssignment(pdfId)
    updateAssignment({ ...assignment, students: assignment.students.filter((s) => s.studentEmail !== email) })
  }

  function updateNote(pdfId: string, email: string, note: string) {
    const assignment = getAssignment(pdfId)
    updateAssignment({ ...assignment, students: assignment.students.map((s) => s.studentEmail === email ? { ...s, note } : s) })
  }

  const hasAnyAssignment = localAssignments.some((a) => a.students.length > 0)
  const studentByEmail = new Map<string, Student>(students.map((s) => [s.email, s]))

  const pdf = pdfs[currentIndex]
  const assignment = pdf ? getAssignment(pdf.id) : null
  const assignedEmails = new Set(assignment?.students.map((s) => s.studentEmail) ?? [])

  return (
    <div className="flex flex-col gap-4">
      {/* Top nav bar */}
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className="flex flex-1 items-center gap-2 overflow-hidden">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-red-100">
            <FileText className="h-3.5 w-3.5 text-red-600" />
          </div>
          <span className="truncate text-sm font-medium">{pdf?.filename}</span>
          <span className="shrink-0 text-xs text-muted-foreground ml-auto">
            {currentIndex + 1} / {pdfs.length}
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => setCurrentIndex((i) => Math.min(pdfs.length - 1, i + 1))}
          disabled={currentIndex === pdfs.length - 1}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Dot indicators */}
      {pdfs.length > 1 && (
        <div className="flex justify-center gap-1.5">
          {pdfs.map((p, i) => {
            const count = getAssignment(p.id).students.length
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setCurrentIndex(i)}
                aria-label={p.filename}
                className={`h-2 w-2 rounded-full transition-colors ${
                  i === currentIndex ? 'bg-primary' : count > 0 ? 'bg-primary/40' : 'bg-muted-foreground/30'
                }`}
              />
            )
          })}
        </div>
      )}

      {/* Stacked view: PDF on top, panel below */}
      {pdf && assignment && (
        <div className="flex flex-col gap-4">
          {/* PDF Preview */}
          <div className="overflow-hidden rounded-lg border border-border bg-muted/20 h-[75vh] min-h-[500px]">
            <PdfPreview key={pdf.id} pdfId={pdf.id} />
          </div>

          {/* Assign panel */}
          <Card className="flex flex-col overflow-hidden">
            <CardHeader className="border-b pb-4 shrink-0">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-sm">Assign students</CardTitle>
                <Badge variant="secondary">{assignment.students.length} assigned</Badge>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-4 pt-4">
              <StudentSelector
                students={students}
                assignedEmails={assignedEmails}
                onAdd={(student) => addStudent(pdf.id, student)}
              />

              {assignment.students.length > 0 ? (
                <ul className="space-y-3">
                  {assignment.students.map((sa) => {
                    const student = studentByEmail.get(sa.studentEmail)
                    return (
                      <li key={sa.studentEmail} className="rounded-lg border bg-muted/30 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            {student ? (
                              <StudentBadge
                                student={student}
                                onRemove={() => removeStudent(pdf.id, sa.studentEmail)}
                              />
                            ) : (
                              <span className="text-xs text-muted-foreground">{sa.studentEmail}</span>
                            )}
                            {student && (
                              <span className="text-xs text-muted-foreground">{sa.studentEmail}</span>
                            )}
                          </div>
                          {!student && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeStudent(pdf.id, sa.studentEmail)}
                              aria-label="Remove"
                              className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        <Textarea
                          value={sa.note}
                          onChange={(e) => updateNote(pdf.id, sa.studentEmail, e.target.value)}
                          placeholder="Optional note to student…"
                          maxLength={500}
                          rows={2}
                          className="mt-2.5 resize-none"
                        />
                        <p className="mt-1 text-right text-xs text-muted-foreground">
                          {sa.note.length}/500
                        </p>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="py-2 text-center text-sm text-muted-foreground">
                  No students assigned yet — search above to add.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => setStep(1)}>
          Back
        </Button>
        <Button type="button" onClick={() => setStep(3)} disabled={!hasAnyAssignment}>
          Continue
        </Button>
      </div>
    </div>
  )
}
