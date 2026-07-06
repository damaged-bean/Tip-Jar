'use client'

import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain } from 'wagmi'
import { sepolia } from 'viem/chains'
import { Wallet, LogOut, AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { shortAddress } from '@/lib/utils'

export function WalletConnect() {
  const { address, isConnected } = useAccount()
  const { connect, connectors, isPending: isConnecting } = useConnect()
  const { disconnect } = useDisconnect()
  const chainId = useChainId()
  const { switchChain, isPending: isSwitching } = useSwitchChain()

  const isWrongNetwork = isConnected && chainId !== sepolia.id

  if (isWrongNetwork) {
    return (
      <Button
        variant="destructive"
        size="sm"
        onClick={() => switchChain({ chainId: sepolia.id })}
        disabled={isSwitching}
        className="gap-2 font-mono text-xs"
      >
        {isSwitching ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <AlertTriangle className="size-3.5" />
        )}
        {isSwitching ? 'Switching…' : 'Switch to Sepolia'}
      </Button>
    )
  }

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1.5">
          <span className="size-2 rounded-full bg-primary" />
          <span className="font-mono text-xs text-foreground">
            {shortAddress(address)}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => disconnect()}
          className="gap-1.5 text-muted-foreground hover:text-foreground"
          aria-label="Disconnect wallet"
        >
          <LogOut className="size-3.5" />
          <span className="text-xs">Disconnect</span>
        </Button>
      </div>
    )
  }

  const injectedConnector = connectors.find((c) => c.id === 'injected') ?? connectors[0]

  return (
    <Button
      size="sm"
      onClick={() => injectedConnector && connect({ connector: injectedConnector })}
      disabled={isConnecting || !injectedConnector}
      className="gap-2"
    >
      {isConnecting ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Wallet className="size-3.5" />
      )}
      {isConnecting ? 'Connecting…' : 'Connect Wallet'}
    </Button>
  )
}
