'use client'

import { useAppState } from '@/app/lib/state'
import type { Student, PdfFile } from '@/app/lib/types'

export default function ReviewStep() {
  const { students, pdfs, assignments, setStep } = useAppState()

  const studentByEmail = new Map<string, Student>(students.map((s) => [s.email, s]))
  const pdfById = new Map<string, PdfFile>(pdfs.map((p) => [p.id, p]))

  // Build per-student summary
  type StudentSummary = {
    student: Student
    pdfs: PdfFile[]
    note: string
  }

  const byEmail = new Map<string, StudentSummary>()

  for (const assignment of assignments) {
    const pdf = pdfById.get(assignment.pdfId)
    if (!pdf) continue

    for (const sa of assignment.students) {
      const student = studentByEmail.get(sa.studentEmail)
      if (!student) continue

      const existing = byEmail.get(sa.studentEmail)
      if (existing) {
        existing.pdfs.push(pdf)
        if (!existing.note && sa.note) {
          existing.note = sa.note
        }
      } else {
        byEmail.set(sa.studentEmail, { student, pdfs: [pdf], note: sa.note })
      }
    }
  }

  const summaries = Array.from(byEmail.values())

  return (
    <div className="space-y-6">
      {summaries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
          <p className="text-sm text-gray-500">No assignments to review. Go back and assign PDFs to students.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500">
            Review what each student will receive before sending.{' '}
            <span className="font-medium text-gray-700">
              {summaries.length} student{summaries.length !== 1 ? 's' : ''}
            </span>{' '}
            will receive emails.
          </p>

          <ul className="space-y-4">
            {summaries.map(({ student, pdfs: assignedPdfs, note }) => (
              <li
                key={student.email}
                className="rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                {/* Student header */}
                <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-4">
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">{student.name}</p>
                    <p className="truncate text-xs text-gray-500">{student.email}</p>
                  </div>
                  <span className="ml-auto flex-shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                    {assignedPdfs.length} PDF{assignedPdfs.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="px-6 py-4 space-y-3">
                  {/* PDF list */}
                  <ul className="space-y-1.5">
                    {assignedPdfs.map((pdf) => (
                      <li key={pdf.id} className="flex items-center gap-2">
                        <svg className="h-4 w-4 flex-shrink-0 text-red-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z" />
                        </svg>
                        <span className="truncate text-sm text-gray-700">{pdf.filename}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Note */}
                  {note ? (
                    <blockquote className="rounded-md border-l-4 border-blue-300 bg-blue-50 px-4 py-2.5">
                      <p className="whitespace-pre-wrap text-sm italic text-blue-800">{note}</p>
                    </blockquote>
                  ) : (
                    <p className="text-xs text-gray-400 italic">No note</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep(2)}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => setStep(4)}
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          Continue to Send
        </button>
      </div>
    </div>
  )
}
