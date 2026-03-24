'use client'

import { useAppState } from '@/app/lib/state'
import UploadStep from './UploadStep'
import AssignStep from './AssignStep'
import ReviewStep from './ReviewStep'
import SendStep from './SendStep'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle2, TriangleAlert } from 'lucide-react'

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
        <Alert className="border-amber-200 bg-amber-50">
          <TriangleAlert className="h-4 w-4 text-amber-500" />
          <AlertDescription className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-amber-800">Previous session found</p>
              <p className="text-sm text-amber-700">Would you like to resume where you left off?</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={discardSession}
                className="border-amber-300 text-amber-700 hover:bg-amber-100"
              >
                Discard
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={resumeSession}
                className="bg-amber-500 text-white hover:bg-amber-600"
              >
                Resume
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Step indicator */}
      <nav aria-label="Progress" className="flex justify-center">
        <ol className="flex w-80 items-center">
          {STEPS.map((s, i) => {
            const isCompleted = step > s.number
            const isCurrent = step === s.number

            return (
              <li key={s.number} className="flex flex-1 items-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={[
                      'flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-all',
                      isCompleted
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : isCurrent
                        ? 'border-2 border-primary bg-background text-primary shadow-sm'
                        : 'border-2 border-muted bg-background text-muted-foreground',
                    ].join(' ')}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      s.number
                    )}
                  </div>
                  <span
                    className={[
                      'text-xs font-medium',
                      isCurrent ? 'text-primary' : isCompleted ? 'text-primary/70' : 'text-muted-foreground',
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
                      isCompleted ? 'bg-primary' : 'bg-muted',
                    ].join(' ')}
                  />
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      {/* Step content */}
      <Card>
        <CardContent className="pt-6">
          {step === 1 && <UploadStep />}
          {step === 2 && <AssignStep />}
          {step === 3 && <ReviewStep />}
          {step === 4 && <SendStep />}
        </CardContent>
      </Card>
    </div>
  )
}
