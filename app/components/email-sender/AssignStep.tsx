'use client'

import { useEffect, useRef, useState } from 'react'
import { useAppState } from '@/app/lib/state'
import type { Assignment, Student } from '@/app/lib/types'

function StudentBadge({
  student,
  onRemove,
}: {
  student: Student
  onRemove: () => void
}) {
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-blue-50 pl-3 pr-1.5 py-1">
      <span className="text-xs font-medium text-blue-800">{student.name}</span>
      <button
        type="button"
        onClick={onRemove}
        className="rounded-full p-0.5 text-blue-400 transition hover:bg-blue-200 hover:text-blue-700"
        aria-label={`Remove ${student.name}`}
      >
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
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
      <input
        type="text"
        value={query}
        placeholder="Search students by name or email…"
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-52 w-full overflow-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
          {filtered.map((s) => (
            <li key={s.email}>
              <button
                type="button"
                className="flex w-full flex-col px-3 py-2 text-left transition hover:bg-blue-50"
                onMouseDown={(e) => {
                  e.preventDefault()
                  handleSelect(s)
                }}
              >
                <span className="text-sm font-medium text-gray-800">{s.name}</span>
                <span className="text-xs text-gray-500">{s.email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && query.length > 0 && filtered.length === 0 && (
        <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm text-gray-500 shadow-lg">
          No matching students
        </div>
      )}
    </div>
  )
}

export default function AssignStep() {
  const { students, pdfs, assignments, setAssignments, setStep } = useAppState()

  // Initialize local assignments from state (for resume support)
  const [localAssignments, setLocalAssignments] = useState<Assignment[]>(() => {
    // Ensure every PDF has an entry
    return pdfs.map((pdf) => {
      const existing = assignments.find((a) => a.pdfId === pdf.id)
      return existing ?? { pdfId: pdf.id, students: [] }
    })
  })

  // Sync local assignments up to global state on every change
  useEffect(() => {
    setAssignments(localAssignments)
  }, [localAssignments, setAssignments])

  function getAssignment(pdfId: string): Assignment {
    return localAssignments.find((a) => a.pdfId === pdfId) ?? { pdfId, students: [] }
  }

  function updateAssignment(updated: Assignment) {
    setLocalAssignments((prev) =>
      prev.map((a) => (a.pdfId === updated.pdfId ? updated : a))
    )
  }

  function addStudent(pdfId: string, student: Student) {
    const assignment = getAssignment(pdfId)
    if (assignment.students.some((s) => s.studentEmail === student.email)) return
    updateAssignment({
      ...assignment,
      students: [...assignment.students, { studentEmail: student.email, note: '' }],
    })
  }

  function removeStudent(pdfId: string, email: string) {
    const assignment = getAssignment(pdfId)
    updateAssignment({
      ...assignment,
      students: assignment.students.filter((s) => s.studentEmail !== email),
    })
  }

  function updateNote(pdfId: string, email: string, note: string) {
    const assignment = getAssignment(pdfId)
    updateAssignment({
      ...assignment,
      students: assignment.students.map((s) =>
        s.studentEmail === email ? { ...s, note } : s
      ),
    })
  }

  const hasAnyAssignment = localAssignments.some((a) => a.students.length > 0)

  const studentByEmail = new Map<string, Student>(students.map((s) => [s.email, s]))

  return (
    <div className="space-y-6">
      {pdfs.map((pdf) => {
        const assignment = getAssignment(pdf.id)
        const assignedEmails = new Set(assignment.students.map((s) => s.studentEmail))

        return (
          <section key={pdf.id} className="rounded-xl border border-gray-200 bg-white shadow-sm">
            {/* Card header */}
            <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-red-100">
                <svg className="h-4 w-4 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z" />
                </svg>
              </div>
              <h3 className="flex-1 truncate text-sm font-semibold text-gray-900">{pdf.filename}</h3>
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                {assignment.students.length} assigned
              </span>
            </div>

            <div className="p-6 space-y-4">
              {/* Student selector */}
              <StudentSelector
                students={students}
                assignedEmails={assignedEmails}
                onAdd={(student) => addStudent(pdf.id, student)}
              />

              {/* Assigned students */}
              {assignment.students.length > 0 ? (
                <ul className="space-y-3">
                  {assignment.students.map((sa) => {
                    const student = studentByEmail.get(sa.studentEmail)
                    return (
                      <li key={sa.studentEmail} className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            {student ? (
                              <StudentBadge
                                student={student}
                                onRemove={() => removeStudent(pdf.id, sa.studentEmail)}
                              />
                            ) : (
                              <span className="text-xs text-gray-500">{sa.studentEmail}</span>
                            )}
                            {student && (
                              <span className="text-xs text-gray-400">{sa.studentEmail}</span>
                            )}
                          </div>
                          {!student && (
                            <button
                              type="button"
                              onClick={() => removeStudent(pdf.id, sa.studentEmail)}
                              className="flex-shrink-0 rounded p-1 text-gray-400 hover:text-red-600"
                              aria-label="Remove"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </div>
                        <textarea
                          value={sa.note}
                          onChange={(e) => updateNote(pdf.id, sa.studentEmail, e.target.value)}
                          placeholder="Optional note to student…"
                          maxLength={500}
                          rows={2}
                          className="mt-2.5 w-full resize-none rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 placeholder-gray-400 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
                        />
                        <p className="mt-1 text-right text-xs text-gray-400">
                          {sa.note.length}/500
                        </p>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="py-2 text-center text-sm text-gray-400">
                  No students assigned yet — search above to add.
                </p>
              )}
            </div>
          </section>
        )
      })}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep(1)}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep(3)}
          disabled={!hasAnyAssignment}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
