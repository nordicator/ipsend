'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
  type ReactNode,
} from 'react'
import { clearAll, loadSession, saveSession } from './db'
import type { Assignment, EmailSenderStep, PdfFile, RosterMeta, Student } from './types'

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------

interface AppState {
  // Email sender
  students: Student[]
  pdfs: PdfFile[]
  assignments: Assignment[]
  step: EmailSenderStep

  // Roster manager
  rosterStudents: Student[]
  rosterMeta: RosterMeta

  // Session
  hasCachedSession: boolean
  isSessionLoaded: boolean
}

const DEFAULT_ROSTER_META: RosterMeta = { classCode: '', year: '', period: '' }

const INITIAL_STATE: AppState = {
  students: [],
  pdfs: [],
  assignments: [],
  step: 1,
  rosterStudents: [],
  rosterMeta: DEFAULT_ROSTER_META,
  hasCachedSession: false,
  isSessionLoaded: false,
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

type Action =
  | { type: 'SET_STUDENTS'; students: Student[] }
  | { type: 'SET_PDFS'; pdfs: PdfFile[] }
  | { type: 'SET_ASSIGNMENTS'; assignments: Assignment[] }
  | { type: 'SET_STEP'; step: EmailSenderStep }
  | { type: 'SET_ROSTER_STUDENTS'; students: Student[] }
  | { type: 'SET_ROSTER_META'; meta: RosterMeta }
  | { type: 'RESUME_SESSION' }
  | { type: 'DISCARD_SESSION' }
  | {
      type: 'LOAD_SESSION'
      payload: {
        students: Student[]
        pdfs: PdfFile[]
        assignments: Assignment[]
        step: EmailSenderStep
      }
    }
  | { type: 'SESSION_LOADED' }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_STUDENTS':
      return { ...state, students: action.students }
    case 'SET_PDFS':
      return { ...state, pdfs: action.pdfs }
    case 'SET_ASSIGNMENTS':
      return { ...state, assignments: action.assignments }
    case 'SET_STEP':
      return { ...state, step: action.step }
    case 'SET_ROSTER_STUDENTS':
      return { ...state, rosterStudents: action.students }
    case 'SET_ROSTER_META':
      return { ...state, rosterMeta: action.meta }
    case 'RESUME_SESSION':
      return { ...state, hasCachedSession: false }
    case 'DISCARD_SESSION':
      return {
        ...INITIAL_STATE,
        rosterStudents: state.rosterStudents,
        rosterMeta: state.rosterMeta,
        isSessionLoaded: true,
      }
    case 'LOAD_SESSION':
      return {
        ...state,
        students: action.payload.students,
        pdfs: action.payload.pdfs,
        assignments: action.payload.assignments,
        step: action.payload.step,
        hasCachedSession: true,
      }
    case 'SESSION_LOADED':
      return { ...state, isSessionLoaded: true }
    default:
      return state
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface AppContextValue extends AppState {
  setStudents: (students: Student[]) => void
  setPdfs: (pdfs: PdfFile[]) => void
  setAssignments: (assignments: Assignment[]) => void
  setStep: (step: EmailSenderStep) => void
  setRosterStudents: (students: Student[]) => void
  setRosterMeta: (meta: RosterMeta) => void
  resumeSession: () => void
  discardSession: () => void
  clearSession: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE)

  // Track whether the initial load has happened so we don't save the empty
  // state before we've had a chance to read from IndexedDB.
  const didLoadRef = useRef(false)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Load session from IndexedDB on mount.
  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const session = await loadSession()
        if (!cancelled && session) {
          const hasData =
            session.students.length > 0 ||
            session.pdfs.length > 0 ||
            session.assignments.length > 0

          if (hasData) {
            dispatch({ type: 'LOAD_SESSION', payload: session })
          }
        }
      } catch {
        // IndexedDB unavailable or parse error — start fresh.
      } finally {
        if (!cancelled) {
          didLoadRef.current = true
          dispatch({ type: 'SESSION_LOADED' })
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  // Debounced save to IndexedDB whenever email-sender state changes.
  useEffect(() => {
    if (!didLoadRef.current) return

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)

    saveTimerRef.current = setTimeout(() => {
      saveSession({
        students: state.students,
        pdfs: state.pdfs,
        assignments: state.assignments,
        step: state.step,
      }).catch(() => {
        // Swallow IndexedDB errors silently.
      })
    }, 500)

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [state.students, state.pdfs, state.assignments, state.step])

  // Actions
  const setStudents = useCallback((students: Student[]) => {
    dispatch({ type: 'SET_STUDENTS', students })
  }, [])

  const setPdfs = useCallback((pdfs: PdfFile[]) => {
    dispatch({ type: 'SET_PDFS', pdfs })
  }, [])

  const setAssignments = useCallback((assignments: Assignment[]) => {
    dispatch({ type: 'SET_ASSIGNMENTS', assignments })
  }, [])

  const setStep = useCallback((step: EmailSenderStep) => {
    dispatch({ type: 'SET_STEP', step })
  }, [])

  const setRosterStudents = useCallback((students: Student[]) => {
    dispatch({ type: 'SET_ROSTER_STUDENTS', students })
  }, [])

  const setRosterMeta = useCallback((meta: RosterMeta) => {
    dispatch({ type: 'SET_ROSTER_META', meta })
  }, [])

  const resumeSession = useCallback(() => {
    dispatch({ type: 'RESUME_SESSION' })
  }, [])

  const discardSession = useCallback(() => {
    clearAll().catch(() => {})
    dispatch({ type: 'DISCARD_SESSION' })
  }, [])

  const clearSession = discardSession

  const value: AppContextValue = {
    ...state,
    setStudents,
    setPdfs,
    setAssignments,
    setStep,
    setRosterStudents,
    setRosterMeta,
    resumeSession,
    discardSession,
    clearSession,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useAppState must be used within an AppProvider')
  }
  return ctx
}
