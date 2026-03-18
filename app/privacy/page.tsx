import Link from 'next/link'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back
          </Link>
        </div>

        <Card className="shadow-sm">
          <CardHeader className="border-b pb-6">
            <CardTitle className="text-2xl font-semibold text-gray-900">
              Privacy Policy
            </CardTitle>
            <CardDescription className="mt-1">
              Last updated: March 18, 2026
            </CardDescription>
          </CardHeader>

          <CardContent className="py-8 space-y-8 text-sm text-gray-700 leading-relaxed">

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">1. Overview</h2>
              <p>
                IPSend is designed with privacy as a default. The developer does not collect,
                store, or have access to any personal information you enter into the application.
                This policy explains what data is handled, where it lives, and how it is used.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">2. Data We Do Not Collect</h2>
              <p>
                IPSend does not collect any data server-side. There are no servers, databases,
                or logging infrastructure associated with this application. Specifically:
              </p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>No analytics or usage tracking.</li>
                <li>No cookies set by this application.</li>
                <li>No error or crash reporting that includes personal data.</li>
                <li>No accounts or user profiles.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">3. Data Stored in Your Browser</h2>
              <p>
                All application data is stored exclusively in your own browser using IndexedDB.
                This includes:
              </p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>PDF files you upload.</li>
                <li>Student names and email addresses you enter.</li>
                <li>Email assignment configurations and per-student notes.</li>
              </ul>
              <p>
                This data never leaves your device except when you explicitly initiate a send,
                at which point PDF attachments and email content are transmitted directly to
                Gmail via the Gmail API — not through any developer-controlled server.
              </p>
              <p>
                You can clear all locally cached data at any time by clearing your browser&apos;s
                site data or using the session reset button within the application.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">4. Google OAuth and Gmail API</h2>
              <p>
                IPSend uses Google Identity Services (GIS) to authenticate you with your Google
                account and obtain a short-lived access token to send emails on your behalf.
                This authentication flow is handled entirely by Google in your browser.
              </p>
              <p>
                The developer never sees, stores, or has access to your Google credentials or
                OAuth tokens. Google&apos;s own privacy policy governs the authentication process:
              </p>
              <p>
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  https://policies.google.com/privacy
                </a>
              </p>
              <p>
                IPSend requests only the minimum Gmail scope necessary to send email
                (<code className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">gmail.send</code>).
                It does not read, modify, or delete any messages in your inbox.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">5. Use of Email Addresses</h2>
              <p>
                Student email addresses you enter are used solely to address the outgoing emails
                you send through IPSend. They are stored only in your browser (as described in
                Section 3) and are transmitted only to Gmail when you initiate a send.
              </p>
              <p>
                Email addresses are never shared with, sold to, or accessible by the developer
                or any third party.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">6. No Analytics or Tracking</h2>
              <p>
                IPSend does not use any analytics services (e.g., Google Analytics, Mixpanel),
                advertising networks, or third-party tracking scripts. No cookies or tracking
                identifiers are set by this application.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">7. Third-Party Services</h2>
              <p>
                IPSend interacts with one external service: the Google Gmail API, used only
                when you explicitly send emails. All other functionality runs locally in your
                browser with no external network requests.
              </p>
              <p>
                IPSend is deployed on Vercel, which serves the application files. Vercel may
                collect standard web server access logs (IP address, request path, timestamp)
                as part of normal infrastructure operation. This is governed by{' '}
                <a
                  href="https://vercel.com/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Vercel&apos;s Privacy Policy
                </a>.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">8. Children&apos;s Privacy</h2>
              <p>
                IPSend is a tool used <em>by</em> teachers, not by students directly. Student
                email addresses are handled as described above and are never transmitted to the
                developer. Teachers using IPSend are responsible for ensuring their use complies
                with applicable student privacy laws (e.g., FERPA, COPPA).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">9. Changes to This Policy</h2>
              <p>
                The developer may update this Privacy Policy from time to time. Any changes will
                be reflected on this page with an updated date. Continued use of IPSend after
                changes are posted constitutes your acceptance of the revised policy.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">10. Contact</h2>
              <p>
                If you have questions or concerns about this Privacy Policy, please contact:
              </p>
              <p>
                <a
                  href="mailto:privacy@[yourdomain].com"
                  className="text-blue-600 hover:underline"
                >
                  privacy@[yourdomain].com
                </a>
              </p>
            </section>

          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-gray-400">
          &copy; {new Date().getFullYear()} IPSend. All rights reserved.
        </p>
      </div>
    </div>
  )
}
