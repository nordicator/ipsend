import Link from 'next/link'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'

export default function TermsOfService() {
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
              Terms of Service
            </CardTitle>
            <CardDescription className="mt-1">
              Last updated: March 18, 2026
            </CardDescription>
          </CardHeader>

          <CardContent className="py-8 space-y-8 text-sm text-gray-700 leading-relaxed">

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">1. Acceptance of Terms</h2>
              <p>
                By accessing or using IPSend, you agree to be bound by these Terms of Service.
                If you do not agree to these terms, please do not use the service.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">2. Description of Service</h2>
              <p>
                IPSend is a browser-based tool designed for educators to distribute PDF files
                to students via Gmail. The service operates entirely within your browser — no
                data is transmitted to or stored on any server operated by the developer.
              </p>
              <p>
                The service is provided <strong>as-is</strong>, for educational use. No warranties,
                express or implied, are made regarding availability, reliability, or fitness for a
                particular purpose.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">3. Your Responsibilities</h2>
              <p>
                You, the teacher or user, are solely responsible for the content you upload and
                distribute through IPSend. This includes, but is not limited to:
              </p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>Ensuring you have the right to distribute any PDF files you upload.</li>
                <li>Verifying that recipient email addresses are accurate and appropriate.</li>
                <li>Complying with all applicable laws, including privacy laws that govern
                  the handling of student information (e.g., FERPA).</li>
                <li>Using the service only for lawful, educational purposes.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">4. Google OAuth and Gmail Access</h2>
              <p>
                IPSend uses Google OAuth 2.0 to send emails on your behalf through the Gmail API.
                By signing in with Google and granting the requested permissions, you explicitly
                authorize IPSend to send emails from your Gmail account to the recipients you
                specify.
              </p>
              <p>
                This authorization is scoped to sending email only. The developer does not have
                access to your Google account or any credentials — the OAuth flow is handled
                entirely by Google Identity Services in your browser.
              </p>
              <p>
                You may revoke this authorization at any time through your{' '}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Google Account permissions
                </a>.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">5. No Server-Side Data Storage</h2>
              <p>
                IPSend does not collect, transmit, or store any user data on external servers.
                All data — including uploaded PDFs, student rosters, and email assignments —
                is stored exclusively in your browser&apos;s local storage (IndexedDB) and is
                never sent to the developer or any third party (other than Gmail, when you
                initiate a send).
              </p>
              <p>
                Clearing your browser data will permanently delete any cached session data.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">6. Limitation of Liability</h2>
              <p>
                The developer shall not be liable for any direct, indirect, incidental, special,
                or consequential damages arising from your use or misuse of IPSend. This includes,
                without limitation, damages resulting from:
              </p>
              <ul className="list-disc list-inside space-y-1 pl-2">
                <li>Sending emails to incorrect recipients.</li>
                <li>Distribution of content you did not have the right to share.</li>
                <li>Loss of locally cached data.</li>
                <li>Interruption or unavailability of Gmail or Google Identity Services.</li>
              </ul>
              <p>
                Use of IPSend is entirely at your own risk.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">7. Modifications to Terms</h2>
              <p>
                The developer reserves the right to update these Terms of Service at any time.
                Continued use of IPSend following any changes constitutes acceptance of the
                revised terms. It is your responsibility to review these terms periodically.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-semibold text-gray-900">8. Governing Law</h2>
              <p>
                These terms are governed by and construed in accordance with applicable law.
                Any disputes arising from use of IPSend shall be resolved under the jurisdiction
                applicable to the developer.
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
