import { 
  ethers, 
  BrowserProvider, 
  Contract, 
  toBeHex, 
  isAddress, 
  ZeroAddress 
} from 'ethers'

declare global {
  interface Window {
    ethereum?: any
  }
}

// Contract ABI (minimal for registration and status checks)
export const PBACK_ABI = [
  {
    inputs: [{ name: '_referrer', type: 'address' }],
    name: 'registerUser',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: '_user', type: 'address' }],
    name: 'getUserInfo',
    outputs: [
      { name: 'referrer', type: 'address' },
      { name: 'leftFilled', type: 'bool' },
      { name: 'rightFilled', type: 'bool' },
      { name: 'directReferralCount', type: 'uint256' },
      { name: 'totalCommissions', type: 'uint256' },
      { name: 'isActive', type: 'bool' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '_user', type: 'address' }],
    name: 'hasBinaryMatch',
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '_isLeft', type: 'bool' }],
    name: 'setBinaryPosition',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
]

// Configuration
export const POLYGON_CONFIG = {
  chainId: 137,
  chainName: 'Polygon',
  nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  rpcUrls: ['https://polygon-rpc.com'],
  blockExplorerUrls: ['https://polygonscan.com'],
}

export const MUMBAI_CONFIG = {
  chainId: 80001,
  chainName: 'Mumbai Testnet',
  nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
  rpcUrls: ['https://rpc-mumbai.maticvigil.com'],
  blockExplorerUrls: ['https://mumbai.polygonscan.com'],
}

// Contract address (update with your deployed address)
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x'

export interface UserInfo {
  referrer: string
  leftFilled: boolean
  rightFilled: boolean
  directReferralCount: number
  totalCommissions: number
  isActive: boolean
}

/**
 * Get current connected wallet address
 */
export async function getConnectedAddress(): Promise<string | null> {
  try {
    if (typeof window === 'undefined' || !window.ethereum) return null
    const accounts = await window.ethereum.request({
      method: 'eth_accounts',
    })
    return accounts && accounts.length > 0 ? accounts[0] : null
  } catch (error) {
    console.error('Error getting connected address:', error)
    return null
  }
}

/**
 * Connect wallet and request accounts
 */
export async function connectWallet(): Promise<string | null> {
  try {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask not installed')
    }

    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts',
    })

    return accounts && accounts.length > 0 ? accounts[0] : null
  } catch (error) {
    console.error('Error connecting wallet:', error)
    throw error
  }
}

/**
 * Switch to Polygon network
 */
export async function switchToPolygon(): Promise<boolean> {
  try {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask not installed')
    }

    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0x89' }], // 137 in hex
    })
    return true
  } catch (error: any) {
    if (error.code === 4902) {
      // Network not added, add it
      try {
        if (typeof window === 'undefined' || !window.ethereum) {
          throw new Error('MetaMask not installed')
        }

        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0x89',
              chainName: POLYGON_CONFIG.chainName,
              rpcUrls: POLYGON_CONFIG.rpcUrls,
              blockExplorerUrls: POLYGON_CONFIG.blockExplorerUrls,
              nativeCurrency: POLYGON_CONFIG.nativeCurrency,
            },
          ],
        })
        return true
      } catch (addError) {
        console.error('Error adding Polygon network:', addError)
        return false
      }
    }
    console.error('Error switching network:', error)
    return false
  }
}

/**
 * Get contract instance
 */
export function getContract(provider: BrowserProvider) {
  const signer = provider.getSigner()
  return new Contract(CONTRACT_ADDRESS, PBACK_ABI, signer)
}

/**
 * Register user on smart contract
 */
export async function registerUserOnChain(
  referrerAddress: string | null,
  leg?: 'left' | 'right'
): Promise<string> {
  try {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask not installed')
    }

    const provider = new BrowserProvider(window.ethereum)
    const contract = getContract(provider)

    // Use zero address if no referrer
    const referrer =
      referrerAddress && isAddress(referrerAddress)
        ? referrerAddress
        : ZeroAddress

    // Log leg parameter for debugging
    if (leg) {
      console.log(`[REGISTRATION] Leg placement: ${leg}`)
    }

    const tx = await contract.registerUser(referrer)
    const receipt = await tx.wait()

    return receipt.transactionHash
  } catch (error) {
    console.error('Error registering user:', error)
    throw error
  }
}

/**
 * Get user information from chain
 */
export async function getUserInfoFromChain(
  userAddress: string
): Promise<UserInfo | null> {
  try {
    if (typeof window === 'undefined' || !window.ethereum) return null

    const provider = new BrowserProvider(window.ethereum)
    const contract = new Contract(CONTRACT_ADDRESS, PBACK_ABI, provider)

    const info = await contract.getUserInfo(userAddress)
    return {
      referrer: info[0],
      leftFilled: info[1],
      rightFilled: info[2],
      directReferralCount: info[3].toNumber(),
      totalCommissions: info[4].toString(),
      isActive: info[5],
    }
  } catch (error) {
    console.error('Error getting user info:', error)
    return null
  }
}

/**
 * Check if user is registered
 */
export async function isUserRegistered(userAddress: string): Promise<boolean> {
  try {
    const userInfo = await getUserInfoFromChain(userAddress)
    return userInfo ? userInfo.isActive : false
  } catch (error) {
    console.error('Error checking registration:', error)
    return false
  }
}

/**
 * Format address for display
 */
export function formatAddress(address: string): string {
  if (!address) return ''
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`
}

/**
 * Validate Ethereum address
 */
export function isValidAddress(address: string): boolean {
  return isAddress(address)
}
