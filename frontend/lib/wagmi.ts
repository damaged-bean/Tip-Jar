import { createConfig, http } from 'wagmi'
import { sepolia } from 'viem/chains'
import { injected } from 'wagmi/connectors'

export const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors: [
    injected(), // MetaMask / any injected wallet
  ],
  transports: {
    [sepolia.id]: http(),
  },
})
