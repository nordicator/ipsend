'use client'

import { useAppState } from '@/app/lib/state'
import UploadStep from './UploadStep'
import AssignStep from './AssignStep'
import ReviewStep from './ReviewStep'
import SendStep from './SendStep'

const STEPS = [
  { number: 1, label: 'Upload' },
  { number: 2, label: 'Assign' },
  { number: 3, label: 'Review' },
  { number: 4, label: 'Send' },
] as const

export default function EmailSender() {
  const { step, hasCachedSession, resumeSession, discardSession } = useAppState()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Cached session banner */}
      {hasCachedSession && (
        <div className="flex items-start justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 shadow-sm">
          <div className="flex items-start gap-3">
            <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-amber-800">Previous session found</p>
              <p className="mt-0.5 text-sm text-amber-700">Would you like to resume where you left off?</p>
            </div>
          </div>
          <div className="flex flex-shrink-0 gap-2">
            <button
              type="button"
              onClick={discardSession}
              className="rounded-md border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={resumeSession}
              className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-600"
            >
              Resume
            </button>
          </div>
        </div>
      )}

      {/* Step indicator */}
      <nav aria-label="Progress">
        <ol className="flex items-center">
          {STEPS.map((s, i) => {
            const isCompleted = step > s.number
            const isCurrent = step === s.number
            const isUpcoming = step < s.number

            return (
              <li key={s.number} className="flex flex-1 items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={[
                      'flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-all',
                      isCompleted
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                        : isCurrent
                        ? 'border-2 border-blue-600 bg-white text-blue-600 shadow-sm shadow-blue-100'
                        : 'border-2 border-gray-200 bg-white text-gray-400',
                    ].join(' ')}
                  >
                    {isCompleted ? (
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      s.number
                    )}
                  </div>
                  <span
                    className={[
                      'text-xs font-medium',
                      isCurrent ? 'text-blue-600' : isCompleted ? 'text-blue-500' : 'text-gray-400',
                    ].join(' ')}
                  >
                    {s.label}
                  </span>
                </div>

                {/* Connector line (not after last step) */}
                {i < STEPS.length - 1 && (
                  <div
                    className={[
                      'mb-6 h-0.5 flex-1 mx-2 rounded transition-all',
                      isCompleted ? 'bg-blue-600' : 'bg-gray-200',
                    ].join(' ')}
                  />
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Step content */}
      <div>
        {step === 1 && <UploadStep />}
        {step === 2 && <AssignStep />}
        {step === 3 && <ReviewStep />}
        {step === 4 && <SendStep />}
      </div>
    </div>
  )
}
