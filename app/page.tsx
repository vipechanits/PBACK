'use client'

import { useState, useEffect } from 'react'
import Navigation from '@/components/Navigation'
import HeroSection from '@/components/HeroSection'
import FeaturesSection from '@/components/FeaturesSection'
import Registration from '@/components/Registration'
import Dashboard from '@/components/Dashboard'
import Footer from '@/components/Footer'
import { isUserRegistered, formatAddress } from '@/lib/web3'

export default function Home() {
  const [currentPage, setCurrentPage] = useState<'landing' | 'register' | 'dashboard'>('landing')
  const [walletConnected, setWalletConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState('')
  const [isRegistered, setIsRegistered] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Check if wallet is already connected
    const checkWallet = async () => {
      if (typeof window !== 'undefined' && (window as any).ethereum) {
        try {
          const accounts = await (window as any).ethereum.request({
            method: 'eth_accounts'
          })
          if (accounts && accounts.length > 0) {
            setWalletAddress(accounts[0])
            setWalletConnected(true)
            
            // Check if user is registered
            const registered = await isUserRegistered(accounts[0])
            setIsRegistered(registered)
            if (registered) {
              setCurrentPage('dashboard')
            }
          }
        } catch (err) {
          console.log('No wallet connected')
        }
      }
    }
    checkWallet()
  }, [])

  const handleConnect = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({
          method: 'eth_requestAccounts'
        })
        if (accounts && accounts.length > 0) {
          setWalletAddress(accounts[0])
          setWalletConnected(true)
          
          // Check if user is registered
          setLoading(true)
          const registered = await isUserRegistered(accounts[0])
          setIsRegistered(registered)
          setLoading(false)
          
          // Move to registration or dashboard
          if (registered) {
            setCurrentPage('dashboard')
          } else {
            setCurrentPage('register')
          }
        }
      } catch (err) {
        console.error('Failed to connect wallet:', err)
      }
    }
  }

  const handleRegistrationComplete = () => {
    setIsRegistered(true)
    setCurrentPage('dashboard')
  }

  return (
    <div>
      <Navigation walletConnected={walletConnected} onConnect={handleConnect} />
      
      {currentPage === 'landing' && (
        <>
          <HeroSection onGetStarted={handleConnect} />
          <div className="container">
            <FeaturesSection />
          </div>
        </>
      )}

      {currentPage === 'register' && walletConnected && (
        <div className="container">
          <Registration
            walletAddress={walletAddress}
            onRegistrationComplete={handleRegistrationComplete}
          />
        </div>
      )}

      {currentPage === 'dashboard' && walletConnected && (
        <div className="container">
          <div style={{ marginBottom: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '5px', border: '1px solid #ddd' }}>
            <small style={{ color: '#666' }}>
              Connected: {formatAddress(walletAddress)}
            </small>
          </div>
          <Dashboard walletConnected={walletConnected} onConnect={handleConnect} />
        </div>
      )}
      
      <Footer />
    </div>
  )
}
