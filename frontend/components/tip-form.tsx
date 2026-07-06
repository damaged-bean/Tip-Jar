'use client'

import { useState, useEffect } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import { Loader2, Send, Coins } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CONTRACT_ADDRESS, TIP_JAR_ABI } from '@/lib/contract'
import { cn } from '@/lib/utils'

const PRESET_AMOUNTS = ['0.001', '0.005', '0.01', '0.05']

interface TipFormProps {
  onSuccess: () => void
}

export function TipForm({ onSuccess }: TipFormProps) {
  const { isConnected } = useAccount()
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [formError, setFormError] = useState('')

  const {
    writeContract,
    data: hash,
    isPending: isWritePending,
    isError: isWriteError,
    error: writeError,
    reset,
  } = useWriteContract()

  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
  } = useWaitForTransactionReceipt({ hash })

  useEffect(() => {
    if (isConfirmed) {
      onSuccess()
      setAmount('')
      setNote('')
      reset()
    }
  }, [isConfirmed, onSuccess, reset])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')

    const parsed = parseFloat(amount)
    if (!amount || isNaN(parsed) || parsed <= 0) {
      setFormError('ETH 금액을 입력해 주세요.')
      return
    }

    try {
      writeContract({
        address: CONTRACT_ADDRESS,
        abi: TIP_JAR_ABI,
        functionName: 'tip',
        args: [note],
        value: parseEther(amount as `${number}`),
      })
    } catch {
      setFormError('트랜잭션을 시작할 수 없습니다.')
    }
  }

  const isBusy = isWritePending || isConfirming

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-5 flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10">
          <Coins className="size-4 text-primary" />
        </div>
        <h2 className="text-base font-semibold text-foreground">후원하기</h2>
      </div>

      {!isConnected ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-10 text-center">
          <p className="text-sm text-muted-foreground">
            후원하려면 지갑을 연결하세요.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Amount input */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tip-amount"
              className="text-xs font-medium text-muted-foreground"
            >
              금액 (ETH)
            </label>
            <div className="relative">
              <input
                id="tip-amount"
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value)
                  setFormError('')
                }}
                disabled={isBusy}
                className={cn(
                  'w-full rounded-xl border border-input bg-input/50 py-2.5 pl-3 pr-14 font-mono text-sm text-foreground placeholder:text-muted-foreground/50',
                  'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-0',
                  'disabled:cursor-not-allowed disabled:opacity-50',
                )}
                aria-describedby={formError ? 'tip-error' : undefined}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-primary">
                ETH
              </span>
            </div>

            {/* Preset amounts */}
            <div className="flex gap-1.5">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  disabled={isBusy}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 font-mono text-xs transition-colors',
                    amount === preset
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-muted/30 text-muted-foreground hover:border-primary/50 hover:text-foreground',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                  )}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Note input */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tip-note"
              className="text-xs font-medium text-muted-foreground"
            >
              메모 <span className="text-muted-foreground/50">(선택)</span>
            </label>
            <textarea
              id="tip-note"
              rows={3}
              placeholder="응원 메시지를 남겨보세요…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isBusy}
              maxLength={280}
              className={cn(
                'w-full resize-none rounded-xl border border-input bg-input/50 p-3 text-sm text-foreground placeholder:text-muted-foreground/50',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-0',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            />
            <span className="self-end text-xs text-muted-foreground/50">
              {note.length}/280
            </span>
          </div>

          {/* Errors */}
          {(formError || isWriteError) && (
            <p
              id="tip-error"
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {formError ||
                (writeError instanceof Error
                  ? writeError.message.split('\n')[0]
                  : '트랜잭션 오류가 발생했습니다.')}
            </p>
          )}

          {/* Success */}
          {isConfirmed && (
            <p
              role="status"
              className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-primary"
            >
              후원이 완료되었습니다. 감사합니다!
            </p>
          )}

          <Button
            type="submit"
            disabled={isBusy}
            className="gap-2 font-semibold"
          >
            {isBusy ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {isWritePending ? '지갑 승인 대기 중…' : '블록 확정 중…'}
              </>
            ) : (
              <>
                <Send className="size-4" />
                후원하기
              </>
            )}
          </Button>

          {hash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-center font-mono text-xs text-muted-foreground underline underline-offset-2 hover:text-primary"
            >
              Etherscan에서 보기 ↗
            </a>
          )}
        </form>
      )}
    </div>
  )
}
