export type Student = {
  name: string
  email: string
}

export type PdfFile = {
  id: string
  filename: string
  size: number
}

export type StudentAssignment = {
  studentEmail: string
  note: string
}

export type Assignment = {
  pdfId: string
  students: StudentAssignment[]
}

export type RosterMeta = {
  classCode: string
  year: string
  period: string
}

export type EmailSenderStep = 1 | 2 | 3 | 4

export type SessionData = {
  students: Student[]
  pdfs: PdfFile[]
  assignments: Assignment[]
  step: EmailSenderStep
}
