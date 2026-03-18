import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { SessionData } from './types'

interface PdfRecord {
  id: string
  filename: string
  size: number
  data: ArrayBuffer
}

interface IPSendDB extends DBSchema {
  pdfs: {
    key: string
    value: PdfRecord
  }
  session: {
    key: string
    value: SessionData
  }
}

const DB_NAME = 'ipsend'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<IPSendDB>> | null = null

function getDb(): Promise<IDBPDatabase<IPSendDB>> {
  if (!dbPromise) {
    dbPromise = openDB<IPSendDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('pdfs')) {
          db.createObjectStore('pdfs', { keyPath: 'id' })
        }
        if (!db.objectStoreNames.contains('session')) {
          db.createObjectStore('session')
        }
      },
    })
  }
  return dbPromise
}

export async function savePdf(
  id: string,
  filename: string,
  size: number,
  data: ArrayBuffer,
): Promise<void> {
  const db = await getDb()
  await db.put('pdfs', { id, filename, size, data })
}

export async function getPdf(id: string): Promise<ArrayBuffer | undefined> {
  const db = await getDb()
  const record = await db.get('pdfs', id)
  return record?.data
}

export async function deletePdf(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('pdfs', id)
}

export async function saveSession(data: SessionData): Promise<void> {
  const db = await getDb()
  await db.put('session', data, 'current')
}

export async function loadSession(): Promise<SessionData | undefined> {
  const db = await getDb()
  return db.get('session', 'current')
}

export async function clearAll(): Promise<void> {
  const db = await getDb()
  const tx = db.transaction(['pdfs', 'session'], 'readwrite')
  await Promise.all([tx.objectStore('pdfs').clear(), tx.objectStore('session').clear(), tx.done])
}
