'use client'

import { useState } from 'react'

interface TeamBinaryData {
  address: string
  leftTeamCount: number
  rightTeamCount: number
  leftTeamVolume: number
  rightTeamVolume: number
  matchedPairs: number
  isLifetimeEligible: boolean
  totalMatches: number
  matchingRatio: string
  distributedCommission: number
  spilloverAmount: number
  spilloverSide: 'left' | 'right'
}

export default function BinaryManagement() {
  const [userAddress, setUserAddress] = useState('')
  const [binaryData, setBinaryData] = useState<TeamBinaryData | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [leftVolume, setLeftVolume] = useState('')
  const [rightVolume, setRightVolume] = useState('')

  const handleCheckStatus = async () => {
    if (!userAddress) {
      setMessage('Please enter user address')
      return
    }
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 1000))
      // Simulate: 6 left team, 7 right team with 1:1 matching
      setBinaryData({
        address: userAddress,
        leftTeamCount: 6,
        rightTeamCount: 7,
        leftTeamVolume: 600,
        rightTeamVolume: 700,
        matchedPairs: 6, // min(6, 7)
        isLifetimeEligible: true,
        totalMatches: 5,
        matchingRatio: '1:1',
        distributedCommission: 38, // 50% of matched commission
        spilloverAmount: 70, // 1 right + 50% accumulated
        spilloverSide: 'right',
      })
      setMessage('✓ Team status loaded')
    } catch (err) {
      setMessage('✗ Error loading data')
    } finally {
      setLoading(false)
    }
  }

  const handleProcessTeamMatching = async () => {
    if (!leftVolume || !rightVolume || !userAddress) {
      setMessage('Enter both volumes')
      return
    }
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 1500))
      const totalMatched = Math.min(6, 7) * Math.min(Number(leftVolume) / 6, Number(rightVolume) / 7)
      const totalComm = (totalMatched * 20) / 100
      const distributed = totalComm * 0.5
      setMessage(
        `✓ Processed: 6 pairs matched | Distributed: $${distributed.toFixed(2)} | Carry forward: $${(totalComm * 0.5).toFixed(2)} + 1 right`
      )
      setLeftVolume('')
      setRightVolume('')
    } catch (err) {
      setMessage('✗ Transaction failed')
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
      <h3 style={{ marginBottom: '1.5rem' }}>🎯 Team-Wide Binary Matching (Spillover)</h3>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Check Status */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
          <h4 style={{ marginBottom: '1rem' }}>📊 Check Team Status</h4>
          <input
            type="text"
            placeholder="User Address"
            value={userAddress}
            onChange={(e) => setUserAddress(e.target.value)}
            style={{
              width: '100%',
              padding: '0.8rem',
              marginBottom: '0.8rem',
              background: 'rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '5px',
              color: 'white',
            }}
          />
          <button
            onClick={handleCheckStatus}
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.8rem',
              background: '#fff',
              color: '#667eea',
              border: 'none',
              borderRadius: '5px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? '⏳ Loading...' : '🔍 Check Status'}
          </button>
        </div>

        {/* Process Team Matching */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
          <h4 style={{ marginBottom: '1rem' }}>💰 Process Team Matching</h4>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.8rem' }}>
            <input
              type="number"
              placeholder="Left Volume"
              value={leftVolume}
              onChange={(e) => setLeftVolume(e.target.value)}
              min="10"
              style={{
                flex: 1,
                padding: '0.8rem',
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '5px',
                color: 'white',
              }}
            />
            <input
              type="number"
              placeholder="Right Volume"
              value={rightVolume}
              onChange={(e) => setRightVolume(e.target.value)}
              min="10"
              style={{
                flex: 1,
                padding: '0.8rem',
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '5px',
                color: 'white',
              }}
            />
          </div>
          <button
            onClick={handleProcessTeamMatching}
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.8rem',
              background: '#fff',
              color: '#667eea',
              border: 'none',
              borderRadius: '5px',
              fontWeight: 'bold',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? '⏳ Processing...' : '⚙️ Process Matching'}
          </button>
        </div>
      </div>

      {/* Team Matching Visualization */}
      {binaryData && (
        <div
          style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '1.5rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
          }}
        >
          <h4 style={{ marginBottom: '1rem' }}>👥 Team-Wide Structure</h4>

          {/* Team Counts */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              marginBottom: '1.5rem',
            }}
          >
            <div
              style={{
                background: 'rgba(100, 150, 255, 0.2)',
                padding: '1rem',
                borderRadius: '5px',
                border: '2px solid rgba(100, 150, 255, 0.5)',
              }}
            >
              <h5 style={{ margin: '0 0 0.5rem 0' }}>👈 Left Team</h5>
              <p style={{ margin: '0.25rem 0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {binaryData.leftTeamCount}
              </p>
              <small style={{ opacity: 0.8 }}>${binaryData.leftTeamVolume} USDT</small>
            </div>
            <div
              style={{
                background: 'rgba(100, 255, 150, 0.2)',
                padding: '1rem',
                borderRadius: '5px',
                border: '2px solid rgba(100, 255, 150, 0.5)',
              }}
            >
              <h5 style={{ margin: '0 0 0.5rem 0' }}>Right Team 👉</h5>
              <p style={{ margin: '0.25rem 0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {binaryData.rightTeamCount}
              </p>
              <small style={{ opacity: 0.8 }}>${binaryData.rightTeamVolume} USDT</small>
            </div>
          </div>

          {/* Matching Result */}
          {binaryData.isLifetimeEligible && (
            <div
              style={{
                background: 'rgba(100, 255, 100, 0.15)',
                padding: '1rem',
                borderRadius: '5px',
                border: '2px solid #64ff64',
                marginBottom: '1rem',
              }}
            >
              <h5 style={{ margin: '0 0 0.5rem 0' }}>✅ Matching Result ({binaryData.matchingRatio})</h5>
              <p style={{ margin: '0.25rem 0', fontSize: '1.2rem', fontWeight: 'bold' }}>
                {binaryData.matchedPairs} Pairs Matched
              </p>
              <p style={{ margin: '0.5rem 0', fontSize: '0.95rem' }}>
                <span style={{ opacity: 0.9 }}>Distributed (50%): </span>
                <strong>${binaryData.distributedCommission.toFixed(2)}</strong>
                <span style={{ opacity: 0.7 }}> per pair</span>
              </p>
            </div>
          )}

          {/* Spillover Details */}
          {binaryData.spilloverAmount > 0 && (
            <div
              style={{
                background: 'rgba(255, 200, 100, 0.2)',
                padding: '1rem',
                borderRadius: '5px',
                border: '2px solid #ffc864',
              }}
            >
              <h5 style={{ margin: '0 0 0.5rem 0' }}>↗️ Carry Forward to Next Cycle</h5>
              <p style={{ margin: '0.25rem 0' }}>
                <span style={{ opacity: 0.9 }}>Side: </span>
                <strong>{binaryData.spilloverSide.toUpperCase()}</strong>
              </p>
              <p style={{ margin: '0.25rem 0' }}>
                <span style={{ opacity: 0.9 }}>Volume: </span>
                <strong>${binaryData.spilloverAmount.toFixed(2)}</strong>
              </p>
              <small style={{ opacity: 0.8, display: 'block', marginTop: '0.5rem' }}>
                {binaryData.spilloverSide === 'right' ? '1' : '1'} unmatched position + 50% accumulated
              </small>
            </div>
          )}
        </div>
      )}

      {/* Info Box */}
      <div
        style={{
          background: 'rgba(100, 150, 255, 0.2)',
          padding: '1rem',
          borderRadius: '8px',
          border: '2px solid rgba(100, 150, 255, 0.5)',
          fontSize: '0.9rem',
          marginBottom: '1rem',
        }}
      >
        <h5 style={{ marginBottom: '0.5rem' }}>📋 Team-Wide Matching Logic:</h5>
        <ul style={{ margin: '0.5rem 0 0 1.5rem', padding: 0 }}>
          <li>✓ Count entire team: self + all downline (left &amp; right)</li>
          <li>✓ Calculate matches: min(leftTeam, rightTeam) = matched pairs</li>
          <li>✓ Distribute 50% of commission evenly among matched pairs</li>
          <li>✓ Accumulate 50% + unmatched volume for next cycle</li>
          <li>✓ Example: 6 left, 7 right = 6 pairs | 1 right carries forward</li>
          <li>✓ Admin-configurable ratios (1:1, 2:2, 3:3, etc.)</li>
        </ul>
      </div>

      {message && (
        <div
          style={{
            padding: '1rem',
            background: message.includes('✗')
              ? 'rgba(255, 100, 100, 0.2)'
              : 'rgba(100, 255, 100, 0.2)',
            border: message.includes('✗') ? '2px solid #ff6464' : '2px solid #64ff64',
            borderRadius: '5px',
            color: '#fff',
          }}
        >
          {message}
        </div>
      )}
    </div>
  )
}
