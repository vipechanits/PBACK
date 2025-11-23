'use client'

import { useState } from 'react'

interface ReEntryStats {
  currentCycle: number
  walletBalance: string
  totalEarned: string
  sponsor: string
  canReEnter: boolean
}

export default function ReEntryManagement() {
  const [stats, setStats] = useState<ReEntryStats>({
    currentCycle: 1,
    walletBalance: '0',
    totalEarned: '0',
    sponsor: '',
    canReEnter: false,
  })
  const [showReEntryConfirm, setShowReEntryConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleCheckReEntry = async () => {
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 500))
      setStats({
        currentCycle: 2,
        walletBalance: '150.50',
        totalEarned: '1250.75',
        sponsor: '0x123abc...7def',
        canReEnter: true,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleReEntry = async () => {
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 1000))
      setShowReEntryConfirm(false)
      setStats(prev => ({
        ...prev,
        currentCycle: prev.currentCycle + 1,
        walletBalance: '0',
        canReEnter: false,
      }))
      alert('✓ Re-entry successful! You are now in Cycle ' + (stats.currentCycle + 1))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        padding: '2rem',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '10px',
        color: 'white',
        marginBottom: '2rem',
      }}
    >
      <h3 style={{ marginBottom: '1.5rem' }}>♻️ Re-Entry System (Infinity Cycles)</h3>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Re-Entry Status */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
          <h4>Re-Entry Wallet Status</h4>
          <div style={{ fontSize: '0.95rem', lineHeight: '2', marginTop: '1rem' }}>
            <div>
              <strong>Current Cycle:</strong> {stats.currentCycle}
            </div>
            <div>
              <strong>Wallet Balance:</strong> {stats.walletBalance} USDT
            </div>
            <div>
              <strong>Total Earned (Lifetime):</strong> {stats.totalEarned} USDT
            </div>
            <div>
              <strong>Sponsor (Same):</strong> {stats.sponsor}
            </div>
            <div style={{ marginTop: '1rem', fontSize: '0.9rem', opacity: 0.9 }}>
              {stats.canReEnter ? (
                <span style={{ color: '#4CAF50' }}>✓ Eligible for Re-entry</span>
              ) : (
                <span style={{ color: '#FFC107' }}>⏳ Need 10 USDT more</span>
              )}
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
          <h4>Re-Entry Process</h4>
          <div style={{ fontSize: '0.9rem', lineHeight: '1.8', marginTop: '1rem' }}>
            <div>✅ All commissions → Re-entry wallet (100%)</div>
            <div>✅ Min 10 USDT → Trigger re-entry</div>
            <div>✅ Same sponsor maintained</div>
            <div>✅ Binary bubble count increases</div>
            <div>✅ New matrix position assigned</div>
            <div>✅ Cycle repeats infinitely</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        <button
          onClick={handleCheckReEntry}
          disabled={loading}
          style={{
            padding: '1rem',
            background: '#2196F3',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1,
            fontWeight: 'bold',
          }}
        >
          {loading ? 'Checking...' : 'Check Re-Entry Status'}
        </button>

        <button
          onClick={() => setShowReEntryConfirm(true)}
          disabled={!stats.canReEnter || loading}
          style={{
            padding: '1rem',
            background: stats.canReEnter ? '#4CAF50' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: stats.canReEnter && !loading ? 'pointer' : 'not-allowed',
            opacity: stats.canReEnter ? 1 : 0.5,
            fontWeight: 'bold',
          }}
        >
          {stats.canReEnter ? 'Process Re-Entry' : 'Not Eligible Yet'}
        </button>
      </div>

      {/* Re-Entry Confirmation Modal */}
      {showReEntryConfirm && (
        <div
          style={{
            background: 'rgba(0,0,0,0.5)',
            padding: '2rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            border: '2px solid #FFD700',
          }}
        >
          <h4>Confirm Re-Entry</h4>
          <div style={{ fontSize: '0.95rem', lineHeight: '2', marginTop: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <strong>Amount:</strong> {stats.walletBalance} USDT
            </div>
            <div>
              <strong>From Wallet:</strong> Re-Entry Wallet
            </div>
            <div>
              <strong>To Cycle:</strong> {stats.currentCycle + 1}
            </div>
            <div>
              <strong>Same Sponsor:</strong> {stats.sponsor}
            </div>
            <div style={{ marginTop: '1rem', fontSize: '0.9rem', opacity: 0.9 }}>
              ✓ Binary bubble count will increase
            </div>
            <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>
              ✓ New matrix position will be assigned
            </div>
            <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>
              ✓ All commissions will continue to re-entry wallet
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={handleReEntry}
              disabled={loading}
              style={{
                padding: '0.8rem 1.5rem',
                background: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
                fontWeight: 'bold',
              }}
            >
              {loading ? 'Processing...' : 'Confirm Re-Entry'}
            </button>
            <button
              onClick={() => setShowReEntryConfirm(false)}
              style={{
                padding: '0.8rem 1.5rem',
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Cycle History Info */}
      <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
        <h4>Cycle Details</h4>
        <div style={{ fontSize: '0.9rem', marginTop: '1rem' }}>
          <div style={{ opacity: 0.9 }}>
            <strong>Cycle 1:</strong> Joined, Bubble Count: 0, Matrix Level 2 Position 1
          </div>
          <div style={{ marginTop: '0.5rem', opacity: 0.9 }}>
            <strong>Cycle 2:</strong> Re-entered, Bubble Count: 1, New Matrix Position
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.85rem', opacity: 0.7 }}>
            📊 Each cycle increases binary bubble count and assigns new matrix position
          </div>
        </div>
      </div>
    </div>
  )
}
