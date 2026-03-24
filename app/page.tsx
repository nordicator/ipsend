'use client'

import Script from 'next/script'
import Link from 'next/link'
import { AppProvider } from '@/app/lib/state'
import RosterManager from '@/app/components/RosterManager'
import EmailSender from '@/app/components/email-sender/EmailSender'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

export default function Home() {
  return (
    <AppProvider>
      <Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" />
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-lg font-semibold text-gray-900">IPSend</span>
              </div>
              <a
                href="https://ayaansajjad.ca"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-gray-400 hover:text-gray-700 transition-colors"
              >
                Created by Ayaan Sajjad
              </a>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs defaultValue="email" className="w-full">
            <TabsList variant="line" className="mb-6 w-full justify-start border-b border-gray-200 rounded-none pb-0 h-auto gap-0">
              <TabsTrigger
                value="email"
                className="px-5 py-3 rounded-none text-sm font-medium"
              >
                Email Sender
              </TabsTrigger>
              <TabsTrigger
                value="roster"
                className="px-5 py-3 rounded-none text-sm font-medium"
              >
                Roster Manager
              </TabsTrigger>
            </TabsList>

            <TabsContent value="email">
              <EmailSender />
            </TabsContent>

            <TabsContent value="roster">
              <RosterManager />
            </TabsContent>
          </Tabs>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-center gap-4">
            <Link
              href="/terms"
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              Terms of Service
            </Link>
            <span className="text-xs text-gray-300" aria-hidden="true">·</span>
            <Link
              href="/privacy"
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              Privacy Policy
            </Link>
          </div>
        </footer>
      </div>
    </AppProvider>
  )
}
