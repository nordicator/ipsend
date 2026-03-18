import Papa from 'papaparse'
import type { Student, RosterMeta } from './types'

export function parseStudentCsv(file: File): Promise<Student[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase(),
      complete(results) {
        const students: Student[] = []

        for (const row of results.data) {
          const name = row['name']?.trim()
          const email = row['email']?.trim()
          if (name && email) {
            students.push({ name, email })
          }
        }

        resolve(students)
      },
      error(err) {
        reject(new Error(`CSV parse error: ${err.message}`))
      },
    })
  })
}

export function generateRosterCsv(students: Student[], _meta: RosterMeta): string {
  return Papa.unparse(
    {
      fields: ['name', 'email'],
      data: students.map((s) => [s.name, s.email]),
    },
    { newline: '\n' },
  )
}

export function getRosterFilename(meta: RosterMeta): string {
  return `${meta.classCode}_${meta.year}_${meta.period}.csv`
}
