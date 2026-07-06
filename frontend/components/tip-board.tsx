'use client'

import { useEffect } from 'react'
import { useReadContract, useBalance } from 'wagmi'
import { formatEther } from 'viem'
import { TrendingUp, Users, Clock, MessageSquare, Wallet } from 'lucide-react'
import { CONTRACT_ADDRESS, TIP_JAR_ABI } from '@/lib/contract'
import { shortAddress, timeAgo, cn } from '@/lib/utils'

interface TipBoardProps {
  refreshKey: number
}

export function TipBoard({ refreshKey }: TipBoardProps) {
  const {
    data: totalRaised,
    refetch: refetchTotal,
    isLoading: isLoadingTotal,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: TIP_JAR_ABI,
    functionName: 'totalRaised',
  })

  const {
    data: tips,
    refetch: refetchTips,
    isLoading: isLoadingTips,
  } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: TIP_JAR_ABI,
    functionName: 'getTips',
  })

  const {
    data: balance,
    refetch: refetchBalance,
    isLoading: isLoadingBalance,
  } = useBalance({ address: CONTRACT_ADDRESS })

  useEffect(() => {
    if (refreshKey > 0) {
      refetchTotal()
      refetchTips()
      refetchBalance()
    }
  }, [refreshKey, refetchTotal, refetchTips, refetchBalance])

  // Newest first
  const sortedTips = tips ? [...tips].reverse() : []
  const tipCount = sortedTips.length

  const totalEth =
    totalRaised !== undefined
      ? parseFloat(formatEther(totalRaised)).toFixed(4)
      : null

  const balanceEth =
    balance !== undefined
      ? parseFloat(formatEther(balance.value)).toFixed(4)
      : null

  return (
    <div className="flex flex-col gap-4">
      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {/* Total raised */}
        <div className="col-span-2 flex items-center justify-between rounded-2xl border border-border bg-card p-5 sm:col-span-1">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              누적 후원액
            </p>
            {isLoadingTotal ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <p className="font-mono text-3xl font-bold text-foreground">
                {totalEth ?? '—'}{' '}
                <span className="text-lg font-semibold text-primary">ETH</span>
              </p>
            )}
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
            <TrendingUp className="size-5 text-primary" />
          </div>
        </div>

        {/* Contract balance */}
        <div className="col-span-2 flex items-center justify-between rounded-2xl border border-border bg-card p-5 sm:col-span-1">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              컨트랙트 잔액
            </p>
            {isLoadingBalance ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <p className="font-mono text-3xl font-bold text-foreground">
                {balanceEth ?? '—'}{' '}
                <span className="text-lg font-semibold text-primary">ETH</span>
              </p>
            )}
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
            <Wallet className="size-5 text-primary" />
          </div>
        </div>

        {/* Tip count */}
        <div className="col-span-2 flex items-center justify-between rounded-2xl border border-border bg-card p-5 sm:col-span-1">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              후원자 수
            </p>
            {isLoadingTips ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="font-mono text-3xl font-bold text-foreground">
                {tipCount}
                <span className="ml-1.5 text-lg font-semibold text-muted-foreground">
                  명
                </span>
              </p>
            )}
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10">
            <Users className="size-5 text-accent" />
          </div>
        </div>
      </div>

      {/* Tips list */}
      <div className="rounded-2xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
          <MessageSquare className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold text-foreground">후원 목록</h2>
          <span className="ml-auto rounded-full bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground">
            최신순
          </span>
        </div>

        {isLoadingTips ? (
          <div className="flex flex-col gap-0 divide-y divide-border">
            {Array.from({ length: 3 }).map((_, i) => (
              <TipItemSkeleton key={i} />
            ))}
          </div>
        ) : sortedTips.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
            <p className="text-sm text-muted-foreground">
              아직 후원이 없습니다.
            </p>
            <p className="text-xs text-muted-foreground/60">
              첫 번째 후원자가 되어보세요!
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {sortedTips.map((tip, idx) => (
              <TipItem key={idx} tip={tip} isTop={idx === 0} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

type TipStruct = {
  from: `0x${string}`
  amount: bigint
  note: string
  timestamp: bigint
}

function TipItem({
  tip,
  isTop,
}: {
  tip: TipStruct
  isTop: boolean
}) {
  const ethAmount = parseFloat(formatEther(tip.amount)).toFixed(4)

  return (
    <li className="flex flex-col gap-1.5 px-5 py-4 transition-colors hover:bg-muted/20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {isTop && (
            <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
              NEW
            </span>
          )}
          <a
            href={`https://sepolia.etherscan.io/address/${tip.from}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-muted-foreground hover:text-primary hover:underline"
          >
            {shortAddress(tip.from)}
          </a>
        </div>
        <span
          className={cn(
            'shrink-0 font-mono text-sm font-semibold',
            'text-accent',
          )}
        >
          {ethAmount} ETH
        </span>
      </div>

      {tip.note && (
        <p className="text-sm leading-relaxed text-foreground/80">&ldquo;{tip.note}&rdquo;</p>
      )}

      <div className="flex items-center gap-1 text-xs text-muted-foreground/60">
        <Clock className="size-3" />
        {timeAgo(tip.timestamp)}
      </div>
    </li>
  )
}

function TipItemSkeleton() {
  return (
    <li className="flex flex-col gap-2 px-5 py-4">
      <div className="flex justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-20" />
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-16" />
    </li>
  )
}

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-muted/50', className)}
      aria-hidden="true"
    />
  )
}
