'use client'

import { useState } from 'react'
import { useAppState } from '@/app/lib/state'
import { sendAllEmails } from '@/app/lib/gmail'
import { getPdf } from '@/app/lib/db'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle2, AlertCircle, Loader2, Send, LogIn } from 'lucide-react'

declare const google: any

type SendResult = {
  sent: string[]
  failed: string[]
}

export default function SendStep() {
  const { students, pdfs, assignments, setStep, clearSession } = useAppState()

  const [subject, setSubject] = useState('')
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null)
  const [result, setResult] = useState<SendResult | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)

  const totalRecipients = (() => {
    const emails = new Set<string>()
    for (const a of assignments) {
      for (const s of a.students) emails.add(s.studentEmail)
    }
    return emails.size
  })()

  function handleGoogleSignIn() {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      scope: 'https://www.googleapis.com/auth/gmail.send',
      callback: (response: { access_token: string }) => {
        setAccessToken(response.access_token)
      },
    })
    client.requestAccessToken()
  }

  async function handleSend() {
    if (!accessToken || !subject.trim()) return
    setSending(true)
    setSendError(null)
    setResult(null)
    setProgress({ current: 0, total: totalRecipients })

    try {
      let sent = 0
      const trackingGetPdf = async (id: string) => {
        const data = await getPdf(id)
        sent++
        setProgress({ current: sent, total: totalRecipients })
        return data
      }

      const res = await sendAllEmails({
        accessToken,
        students,
        assignments,
        pdfs,
        subject: subject.trim(),
        getPdfData: trackingGetPdf,
      })

      setResult(res)
      if (res.failed.length === 0) {
        clearSession()
      }
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setSending(false)
      setProgress(null)
    }
  }

  const canSend = subject.trim().length > 0 && accessToken !== null && !sending

  return (
    <div className="space-y-6">
      {/* Subject line */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Email Subject</CardTitle>
          <CardDescription>This subject line will be used for all emails sent.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-1.5">
            <Label htmlFor="email-subject" className="sr-only">Email Subject</Label>
            <Input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Your assignment for Unit 3"
              disabled={sending}
            />
          </div>
        </CardContent>
      </Card>

      {/* Google Sign-In */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Google Account</CardTitle>
          <CardDescription>
            Sign in with Google to authorize sending emails via your Gmail account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {accessToken ? (
            <div className="flex items-center gap-3 rounded-lg bg-green-50 px-4 py-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
              <span className="text-sm font-medium text-green-800">Signed in</span>
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={() => setAccessToken(null)}
                className="ml-auto h-auto p-0 text-xs text-green-600 hover:text-green-800"
              >
                Sign out
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleSignIn}
              disabled={sending}
              className="flex items-center gap-3"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Sign in with Google
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Send Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Send Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Recipients</dt>
              <dd className="font-medium">{totalRecipients} student{totalRecipients !== 1 ? 's' : ''}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">PDFs</dt>
              <dd className="font-medium">{pdfs.length} file{pdfs.length !== 1 ? 's' : ''}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subject</dt>
              <dd className="max-w-xs truncate text-right font-medium">
                {subject.trim() || <span className="italic text-muted-foreground">Not set</span>}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Progress */}
      {sending && progress && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-primary">
                Sending {progress.current} of {progress.total}…
              </span>
              <span className="text-primary/70">
                {Math.round((progress.current / progress.total) * 100)}%
              </span>
            </div>
            <Progress value={(progress.current / progress.total) * 100} className="h-2" />
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {sendError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <span className="font-medium">Error sending emails — </span>
            {sendError}
          </AlertDescription>
        </Alert>
      )}

      {/* Results */}
      {result && (
        <Card className={result.failed.length === 0 ? 'border-green-200 bg-green-50' : 'border-yellow-200 bg-yellow-50'}>
          <CardHeader className="pb-3">
            <CardTitle className={`text-sm ${result.failed.length === 0 ? 'text-green-800' : 'text-yellow-800'}`}>
              {result.failed.length === 0
                ? `All ${result.sent.length} email${result.sent.length !== 1 ? 's' : ''} sent successfully!`
                : `${result.sent.length} sent, ${result.failed.length} failed`}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {result.sent.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-green-700">Sent</p>
                <ul className="space-y-1">
                  {result.sent.map((email) => (
                    <li key={email} className="flex items-center gap-2 text-sm text-green-800">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-600" />
                      {email}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.failed.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-red-700">Failed</p>
                <ul className="space-y-1">
                  {result.failed.map((email) => (
                    <li key={email} className="flex items-center gap-2 text-sm text-red-800">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-500" />
                      {email}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-yellow-700">
                  You can retry failed recipients by sending again (already-sent students will still receive duplicates — review before retrying).
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" onClick={() => setStep(3)} disabled={sending}>
          Back
        </Button>
        <Button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
        >
          {sending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send All Emails
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
