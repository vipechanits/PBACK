'use client'

import { useState, useEffect } from 'react'
import {
  registerUserOnChain,
  isValidAddress,
  formatAddress,
  switchToPolygon,
} from '@/lib/web3'
import { parseReferralParams, getLegName, getLegEmoji } from '@/lib/referralLinks'
import { getNextLegForNoSponsor } from '@/lib/adminSettings'

interface RegistrationProps {
  walletAddress: string
  onRegistrationComplete: () => void
}

export default function Registration({
  walletAddress,
  onRegistrationComplete,
}: RegistrationProps) {
  const [referrer, setReferrer] = useState('')
  const [leg, setLeg] = useState<'left' | 'right' | undefined>()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [txHash, setTxHash] = useState('')
  const [step, setStep] = useState<'input' | 'confirm' | 'processing'>('input')

  // Parse referral link on component mount
  useEffect(() => {
    const params = parseReferralParams()
    if (params?.referrer) {
      setReferrer(params.referrer)
      setLeg(params.leg)
    }
  }, [])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setTxHash('')

    try {
      // Validate referrer if provided
      if (referrer && !isValidAddress(referrer)) {
        throw new Error('Invalid referrer address')
      }

      if (referrer.toLowerCase() === walletAddress.toLowerCase()) {
        throw new Error('Cannot set yourself as referrer')
      }

      // Switch to Polygon network
      const switched = await switchToPolygon()
      if (!switched) {
        throw new Error('Failed to switch to Polygon network')
      }

      setStep('processing')

      // Determine leg for placement
      let placementLeg = leg;
      if (!referrer) {
        // No sponsor: use alternating left/right placement
        placementLeg = getNextLegForNoSponsor();
      }

      // Register on chain with leg parameter
      const hash = await registerUserOnChain(referrer || null, placementLeg)
      setTxHash(hash)
      setMessage(
        `✓ Registration successful! Transaction: ${hash.substring(0, 10)}...`
      )
      setStep('confirm')

      // Wait a moment then show dashboard
      setTimeout(() => {
        onRegistrationComplete()
      }, 2000)
    } catch (err: any) {
      setStep('input')
      const errorMsg = err.message || 'Registration failed'
      setMessage(`✗ ${errorMsg}`)
      console.error('Registration error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        maxWidth: '500px',
        margin: '2rem auto',
        padding: '2rem',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '10px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        color: 'white',
      }}
    >
      <h2 style={{ marginBottom: '1rem', textAlign: 'center' }}>
        👤 Create Your PBACK Account
      </h2>

      {step === 'input' && (
        <form onSubmit={handleRegister}>
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              Your Wallet
            </label>
            <div
              style={{
                padding: '1rem',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '5px',
                border: '1px solid rgba(255,255,255,0.3)',
                fontFamily: 'monospace',
                fontSize: '0.9rem',
              }}
            >
              {formatAddress(walletAddress)}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              Referrer Address (Optional)
            </label>
            {leg && referrer && (
              <div
                style={{
                  padding: '0.8rem',
                  marginBottom: '0.8rem',
                  background: leg === 'left' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                  borderRadius: '5px',
                  border: `2px solid ${leg === 'left' ? '#3b82f6' : '#ef4444'}`,
                  color: leg === 'left' ? '#93c5fd' : '#fca5a5',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                }}
              >
                {getLegEmoji(leg)} Placing you in: <strong>{getLegName(leg)}</strong>
              </div>
            )}
            {!referrer && (
              <div
                style={{
                  padding: '0.8rem',
                  marginBottom: '0.8rem',
                  background: 'rgba(107, 114, 128, 0.2)',
                  borderRadius: '5px',
                  border: '2px solid #6b7280',
                  color: '#d1d5db',
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                }}
              >
                📍 No Sponsor: Will be placed alternately in ROOT wallet network (left ↔ right)
              </div>
            )}
            <input
              type="text"
              value={referrer}
              onChange={(e) => setReferrer(e.target.value)}
              placeholder="0x... (leave blank for no referrer)"
              disabled={!!referrer && !!leg}
              style={{
                width: '100%',
                padding: '0.8rem',
                border: '2px solid rgba(255,255,255,0.3)',
                borderRadius: '5px',
                background: 'rgba(255,255,255,0.1)',
                color: 'white',
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                opacity: referrer && leg ? 0.6 : 1,
              }}
            />
            <small style={{ display: 'block', marginTop: '0.5rem', opacity: 0.8 }}>
              Enter your sponsor's wallet address to start earning commissions through their network
            </small>
          </div>

          <div
            style={{
              background: 'rgba(255,255,255,0.1)',
              padding: '1rem',
              borderRadius: '5px',
              marginBottom: '1.5rem',
              fontSize: '0.9rem',
              lineHeight: '1.6',
            }}
          >
            <h4 style={{ marginBottom: '0.5rem' }}>✅ After Registration:</h4>
            <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
              <li>Access the dashboard</li>
              <li>Start earning commissions</li>
              <li>Build your referral network</li>
              <li>Manage binary positions</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1rem',
              background: '#fff',
              color: '#667eea',
              border: 'none',
              borderRadius: '5px',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '⏳ Registering...' : '✓ Register'}
          </button>

          {message && (
            <div
              style={{
                marginTop: '1rem',
                padding: '1rem',
                background: message.includes('✗')
                  ? 'rgba(255,100,100,0.2)'
                  : 'rgba(100,255,100,0.2)',
                border: message.includes('✗')
                  ? '2px solid #ff6464'
                  : '2px solid #64ff64',
                borderRadius: '5px',
                color: '#fff',
                textAlign: 'center',
              }}
            >
              {message}
            </div>
          )}
        </form>
      )}

      {step === 'processing' && (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div
            style={{
              fontSize: '3rem',
              marginBottom: '1rem',
              animation: 'spin 2s linear infinite',
            }}
          >
            ⏳
          </div>
          <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
            Processing your registration...
          </p>
          <small style={{ opacity: 0.8 }}>
            This may take a moment. Please wait.
          </small>
        </div>
      )}

      {step === 'confirm' && (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
          <h3 style={{ marginBottom: '1rem' }}>Welcome to PBACK!</h3>
          <p style={{ marginBottom: '1rem' }}>Your account has been created successfully.</p>
          {txHash && (
            <a
              href={`https://polygonscan.com/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                padding: '0.5rem 1rem',
                background: 'rgba(255,255,255,0.2)',
                color: '#fff',
                textDecoration: 'none',
                borderRadius: '5px',
                marginBottom: '1rem',
                fontSize: '0.9rem',
              }}
            >
              View Transaction →
            </a>
          )}
          <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>
            Redirecting to dashboard...
          </p>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
