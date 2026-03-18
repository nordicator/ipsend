'use client'

import { useState } from 'react'
import { useAppState } from '@/app/lib/state'
import { sendAllEmails } from '@/app/lib/gmail'
import { getPdf } from '@/app/lib/db'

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
      // Wrap getPdf to track progress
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
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <label htmlFor="email-subject" className="mb-1.5 block text-sm font-semibold text-gray-900">
          Email Subject
        </label>
        <p className="mb-3 text-sm text-gray-500">This subject line will be used for all emails sent.</p>
        <input
          id="email-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Your assignment for Unit 3"
          disabled={sending}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-60"
        />
      </section>

      {/* Google Sign-In */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-semibold text-gray-900">Google Account</h2>
        <p className="mb-4 text-sm text-gray-500">
          Sign in with Google to authorize sending emails via your Gmail account.
        </p>

        {accessToken ? (
          <div className="flex items-center gap-3 rounded-lg bg-green-50 px-4 py-3">
            <svg className="h-5 w-5 flex-shrink-0 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
            </svg>
            <span className="text-sm font-medium text-green-800">Signed in ✓</span>
            <button
              type="button"
              onClick={() => setAccessToken(null)}
              className="ml-auto text-xs text-green-600 underline hover:text-green-800"
            >
              Sign out
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={sending}
            className="flex items-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Sign in with Google
          </button>
        )}
      </section>

      {/* Summary */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">Send Summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Recipients</dt>
            <dd className="font-medium text-gray-800">{totalRecipients} student{totalRecipients !== 1 ? 's' : ''}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">PDFs</dt>
            <dd className="font-medium text-gray-800">{pdfs.length} file{pdfs.length !== 1 ? 's' : ''}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Subject</dt>
            <dd className="max-w-xs truncate text-right font-medium text-gray-800">
              {subject.trim() || <span className="italic text-gray-400">Not set</span>}
            </dd>
          </div>
        </dl>
      </section>

      {/* Progress */}
      {sending && progress && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-blue-800">
              Sending {progress.current} of {progress.total}…
            </span>
            <span className="text-blue-600">
              {Math.round((progress.current / progress.total) * 100)}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-blue-200">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {sendError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">Error sending emails</p>
          <p className="mt-1 text-sm text-red-700">{sendError}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className={`rounded-xl border p-5 ${result.failed.length === 0 ? 'border-green-200 bg-green-50' : 'border-yellow-200 bg-yellow-50'}`}>
          <h3 className={`mb-3 text-sm font-semibold ${result.failed.length === 0 ? 'text-green-800' : 'text-yellow-800'}`}>
            {result.failed.length === 0
              ? `All ${result.sent.length} email${result.sent.length !== 1 ? 's' : ''} sent successfully!`
              : `${result.sent.length} sent, ${result.failed.length} failed`}
          </h3>

          {result.sent.length > 0 && (
            <div className="mb-3">
              <p className="mb-1.5 text-xs font-medium text-green-700 uppercase tracking-wide">Sent</p>
              <ul className="space-y-1">
                {result.sent.map((email) => (
                  <li key={email} className="flex items-center gap-2 text-sm text-green-800">
                    <svg className="h-3.5 w-3.5 flex-shrink-0 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                    </svg>
                    {email}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.failed.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-medium text-red-700 uppercase tracking-wide">Failed</p>
              <ul className="space-y-1">
                {result.failed.map((email) => (
                  <li key={email} className="flex items-center gap-2 text-sm text-red-800">
                    <svg className="h-3.5 w-3.5 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z" clipRule="evenodd" />
                    </svg>
                    {email}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-yellow-700">
                You can retry failed recipients by sending again (already-sent students will still receive duplicates — review before retrying).
              </p>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep(3)}
          disabled={sending}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className="flex items-center gap-2 rounded-lg bg-green-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {sending ? (
            <>
              <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Sending…
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
              </svg>
              Send All Emails
            </>
          )}
        </button>
      </div>
    </div>
  )
}
