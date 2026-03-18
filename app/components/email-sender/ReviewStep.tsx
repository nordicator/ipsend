'use client'

import { useAppState } from '@/app/lib/state'
import type { Student, PdfFile } from '@/app/lib/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { FileText } from 'lucide-react'

export default function ReviewStep() {
  const { students, pdfs, assignments, setStep } = useAppState()

  const studentByEmail = new Map<string, Student>(students.map((s) => [s.email, s]))
  const pdfById = new Map<string, PdfFile>(pdfs.map((p) => [p.id, p]))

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
        <div className="rounded-xl border border-dashed bg-muted/30 px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No assignments to review. Go back and assign PDFs to students.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Review what each student will receive before sending.{' '}
            <span className="font-medium text-foreground">
              {summaries.length} student{summaries.length !== 1 ? 's' : ''}
            </span>{' '}
            will receive emails.
          </p>

          <ul className="space-y-4">
            {summaries.map(({ student, pdfs: assignedPdfs, note }, index) => (
              <li key={student.email}>
                <Card>
                  <CardHeader className="border-b pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{student.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{student.email}</p>
                      </div>
                      <Badge variant="secondary">
                        {assignedPdfs.length} PDF{assignedPdfs.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3 pt-4">
                    <ul className="space-y-1.5">
                      {assignedPdfs.map((pdf) => (
                        <li key={pdf.id} className="flex items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-red-400" />
                          <span className="truncate text-sm text-foreground/80">{pdf.filename}</span>
                        </li>
                      ))}
                    </ul>

                    {note ? (
                      <blockquote className="rounded-md border-l-4 border-primary/40 bg-primary/5 px-4 py-2.5">
                        <p className="whitespace-pre-wrap text-sm italic text-primary/80">{note}</p>
                      </blockquote>
                    ) : (
                      <p className="text-xs italic text-muted-foreground">No note</p>
                    )}
                  </CardContent>
                </Card>

                {index < summaries.length - 1 && <Separator className="mt-4" />}
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => setStep(2)}>
          Back
        </Button>
        <Button type="button" onClick={() => setStep(4)}>
          Continue to Send
        </Button>
      </div>
    </div>
  )
}
