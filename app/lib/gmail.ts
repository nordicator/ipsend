import type { Student, Assignment, PdfFile } from './types'

const BOUNDARY = '----IPSendMimeBoundary'

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  // Process in chunks to avoid stack overflow on large files
  const chunkSize = 8192
  for (let i = 0; i < bytes.byteLength; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize)
    binary += String.fromCharCode(...chunk)
  }
  return btoa(binary)
}

export function buildMimeEmail(opts: {
  to: string
  subject: string
  body: string
  attachments: Array<{ filename: string; data: ArrayBuffer }>
}): string {
  const { to, subject, body, attachments } = opts

  const lines: string[] = []

  lines.push(`To: ${to}`)
  lines.push(`Subject: ${subject}`)
  lines.push('MIME-Version: 1.0')
  lines.push(`Content-Type: multipart/mixed; boundary="${BOUNDARY}"`)
  lines.push('')

  // Text body part
  lines.push(`--${BOUNDARY}`)
  lines.push('Content-Type: text/plain; charset="UTF-8"')
  lines.push('Content-Transfer-Encoding: 7bit')
  lines.push('')
  lines.push(body)
  lines.push('')

  // Attachment parts
  for (const attachment of attachments) {
    const b64 = arrayBufferToBase64(attachment.data)
    // Encode filename for Content-Disposition (basic ASCII escaping)
    const safeFilename = attachment.filename.replace(/"/g, '\\"')

    lines.push(`--${BOUNDARY}`)
    lines.push('Content-Type: application/pdf')
    lines.push('Content-Transfer-Encoding: base64')
    lines.push(`Content-Disposition: attachment; filename="${safeFilename}"`)
    lines.push('')

    // Split base64 into 76-character lines per RFC 2045
    for (let i = 0; i < b64.length; i += 76) {
      lines.push(b64.slice(i, i + 76))
    }
    lines.push('')
  }

  lines.push(`--${BOUNDARY}--`)

  const raw = lines.join('\r\n')
  const encoded = new TextEncoder().encode(raw)
  return encodeBase64Url(encoded)
}

export async function sendEmail(accessToken: string, raw: string): Promise<void> {
  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  })

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText)
    throw new Error(`Gmail API error ${response.status}: ${text}`)
  }
}

export async function sendAllEmails(opts: {
  accessToken: string
  students: Student[]
  assignments: Assignment[]
  pdfs: PdfFile[]
  subject: string
  getPdfData: (id: string) => Promise<ArrayBuffer | undefined>
}): Promise<{ sent: string[]; failed: string[] }> {
  const { accessToken, students, assignments, pdfs, subject, getPdfData } = opts

  // Build a lookup from pdfId -> PdfFile metadata
  const pdfById = new Map<string, PdfFile>(pdfs.map((p) => [p.id, p]))

  // Group assignments by student email
  // Map: studentEmail -> { note, pdfIds[] }
  type StudentMailData = { note: string; pdfIds: string[] }
  const byStudent = new Map<string, StudentMailData>()

  for (const assignment of assignments) {
    for (const sa of assignment.students) {
      const existing = byStudent.get(sa.studentEmail)
      if (existing) {
        existing.pdfIds.push(assignment.pdfId)
        // Only use a non-empty note if we don't already have one
        if (!existing.note && sa.note) {
          existing.note = sa.note
        }
      } else {
        byStudent.set(sa.studentEmail, { note: sa.note, pdfIds: [assignment.pdfId] })
      }
    }
  }

  // Build a lookup from email -> Student for display name (To: header)
  const studentByEmail = new Map<string, Student>(students.map((s) => [s.email, s]))

  const sent: string[] = []
  const failed: string[] = []

  for (const [email, { note, pdfIds }] of byStudent) {
    try {
      // Fetch binary data for each assigned PDF
      const attachments: Array<{ filename: string; data: ArrayBuffer }> = []

      for (const pdfId of pdfIds) {
        const meta = pdfById.get(pdfId)
        if (!meta) continue

        const data = await getPdfData(pdfId)
        if (!data) continue

        attachments.push({ filename: meta.filename, data })
      }

      // Format To: header with display name if available
      const student = studentByEmail.get(email)
      const to = student ? `${student.name} <${email}>` : email

      const raw = buildMimeEmail({ to, subject, body: note, attachments })
      await sendEmail(accessToken, raw)
      sent.push(email)
    } catch {
      failed.push(email)
    }
  }

  return { sent, failed }
}
