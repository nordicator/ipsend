'use client'

import { useState } from 'react'
import Script from 'next/script'
import { AppProvider } from '@/app/lib/state'
import RosterManager from '@/app/components/RosterManager'
import EmailSender from '@/app/components/email-sender/EmailSender'

type Tab = 'roster' | 'email'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('email')

  return (
    <AppProvider>
      <Script src="https://accounts.google.com/gsi/client" strategy="lazyOnload" />
      <div className="min-h-screen bg-gray-50">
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
            </div>

            {/* Tabs */}
            <div className="flex gap-0 -mb-px">
              <button
                onClick={() => setActiveTab('email')}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'email'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Email Sender
              </button>
              <button
                onClick={() => setActiveTab('roster')}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'roster'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Roster Manager
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'email' ? <EmailSender /> : <RosterManager />}
        </main>
      </div>
    </AppProvider>
  )
}
