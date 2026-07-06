'use client'

import { useState } from 'react'
import { WalletConnect } from '@/components/wallet-connect'
import { TipForm } from '@/components/tip-form'
import { TipBoard } from '@/components/tip-board'
import { WithdrawPanel } from '@/components/withdraw-panel'

export function TipJarApp() {
  const [refreshKey, setRefreshKey] = useState(0)

  function refresh() {
    setRefreshKey((k) => k + 1)
  }

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            {/* Diamond icon */}
            <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className="size-4"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10 1.5L2 7.5l8 11 8-11L10 1.5zm0 2.236l5.764 3.764L10 16.264 4.236 7.5 10 3.736z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold leading-none tracking-tight text-foreground">
                TipJar
              </h1>
              <p className="text-[10px] font-mono text-muted-foreground">
                Sepolia Testnet
              </p>
            </div>
          </div>

          <WalletConnect />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {/* Hero */}
        <div className="mb-8 text-center">
          <h2 className="mb-2 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            후원 보드
          </h2>
          <p className="text-pretty text-sm text-muted-foreground">
            ETH를 보내고 메시지를 남겨 창작자를 응원하세요.
          </p>
        </div>

        {/* Owner panel — only rendered if connected == owner */}
        <div className="mb-6">
          <WithdrawPanel refreshKey={refreshKey} onSuccess={refresh} />
        </div>

        {/* Two-column layout */}
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Left: board */}
          <TipBoard refreshKey={refreshKey} />

          {/* Right: form (sticky on large screens) */}
          <div className="lg:sticky lg:top-[73px] lg:self-start">
            <TipForm onSuccess={refresh} />
          </div>
        </div>
      </main>

      <footer className="mt-12 border-t border-border py-6 text-center font-mono text-xs text-muted-foreground/50">
        Powered by Ethereum · Sepolia Testnet · Not audited
      </footer>
    </div>
  )
}
