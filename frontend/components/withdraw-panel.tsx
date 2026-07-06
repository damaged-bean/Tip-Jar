'use client'

import { useEffect } from 'react'
import {
  useAccount,
  useReadContract,
  useBalance,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi'
import { formatEther } from 'viem'
import { ShieldCheck, ArrowDownToLine, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CONTRACT_ADDRESS, TIP_JAR_ABI } from '@/lib/contract'

interface WithdrawPanelProps {
  refreshKey: number
  onSuccess: () => void
}

export function WithdrawPanel({ refreshKey, onSuccess }: WithdrawPanelProps) {
  const { address, isConnected } = useAccount()

  const { data: ownerAddress } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: TIP_JAR_ABI,
    functionName: 'owner',
  })

  const {
    data: balance,
    refetch: refetchBalance,
  } = useBalance({ address: CONTRACT_ADDRESS })

  const {
    writeContract,
    data: hash,
    isPending: isWritePending,
    isError: isWithdrawError,
    error: withdrawError,
    reset,
  } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash })

  // Refresh balance on external refresh trigger
  useEffect(() => {
    if (refreshKey > 0) {
      refetchBalance()
    }
  }, [refreshKey, refetchBalance])

  // After successful withdraw, trigger global refresh & refetch balance
  useEffect(() => {
    if (isConfirmed) {
      refetchBalance()
      onSuccess()
      reset()
    }
  }, [isConfirmed, onSuccess, refetchBalance, reset])

  const isOwner =
    isConnected &&
    address &&
    ownerAddress &&
    address.toLowerCase() === (ownerAddress as string).toLowerCase()

  if (!isOwner) return null

  const contractEth = balance
    ? parseFloat(formatEther(balance.value)).toFixed(4)
    : '—'

  const isBusy = isWritePending || isConfirming
  const isEmpty = balance?.value === BigInt(0)

  function handleWithdraw() {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: TIP_JAR_ABI,
      functionName: 'withdraw',
    })
  }

  return (
    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15">
            <ShieldCheck className="size-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              오너 패널
            </p>
            <p className="text-xs text-muted-foreground">
              컨트랙트 잔액:{' '}
              <span className="font-mono font-semibold text-accent">
                {contractEth} ETH
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button
            onClick={handleWithdraw}
            disabled={isBusy || isEmpty}
            variant="outline"
            size="sm"
            className="gap-2 border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <ArrowDownToLine className="size-3.5" />
            )}
            {isWritePending
              ? '지갑 승인 대기 중…'
              : isConfirming
                ? '블록 확정 중…'
                : isEmpty
                  ? '잔액 없음'
                  : '전액 출금'}
          </Button>

          {isWithdrawError && (
            <p className="text-xs text-destructive">
              {withdrawError instanceof Error
                ? withdrawError.message.split('\n')[0]
                : '출금 오류가 발생했습니다.'}
            </p>
          )}

          {isConfirmed && (
            <p className="text-xs text-primary">출금이 완료되었습니다.</p>
          )}

          {hash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-muted-foreground underline underline-offset-2 hover:text-primary"
            >
              Etherscan에서 보기 ↗
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
