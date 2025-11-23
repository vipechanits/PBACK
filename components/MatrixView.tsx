'use client'

import { useState } from 'react'

interface MatrixUser {
  address: string
  level: number
  downline: number
}

export default function MatrixView() {
  const [sponsorAddress, setSponsorAddress] = useState('')
  const [matrixData, setMatrixData] = useState<{
    level: number
    position: number
    spots: number
    filled: number
    users: MatrixUser[]
  } | null>(null)
  const [loading, setLoading] = useState(false)

  const handleViewMatrix = async () => {
    if (!sponsorAddress) return
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 500))
      setMatrixData({
        level: 3,
        position: 5,
        spots: 27,
        filled: 12,
        users: [
          { address: sponsorAddress.substring(0, 10) + '...', level: 1, downline: 11 },
          { address: '0x123abc...', level: 2, downline: 3 },
          { address: '0x456def...', level: 2, downline: 2 },
        ],
      })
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
      <h3 style={{ marginBottom: '1.5rem' }}>🌍 Global Matrix (5-Level BFS)</h3>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* View Matrix */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
          <h4>View Matrix Position</h4>
          <input
            type="text"
            placeholder="Enter address"
            value={sponsorAddress}
            onChange={e => setSponsorAddress(e.target.value)}
            style={{
              width: '100%',
              padding: '0.8rem',
              marginBottom: '1rem',
              border: 'none',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.9)',
              color: '#333',
            }}
          />
          <button
            onClick={handleViewMatrix}
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.8rem',
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? 'Loading...' : 'View Position'}
          </button>
        </div>

        {/* 63-Spot Tracker */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
          <h4>63-Spot Matrix Tracker</h4>
          <div style={{ fontSize: '0.9rem', lineHeight: '1.8' }}>
            <div>Level 1: 1/1 🟢</div>
            <div>Level 2: 3/3 🟢</div>
            <div>Level 3: 9/9 🟢</div>
            <div>Level 4: 15/27 🟡</div>
            <div>Level 5: 8/23 🟡</div>
          </div>
        </div>
      </div>

      {/* Matrix Structure */}
      {matrixData && (
        <div
          style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '1.5rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
          }}
        >
          <h4>Your Position</h4>
          <div style={{ fontSize: '0.95rem', lineHeight: '2' }}>
            <div>
              <strong>Level:</strong> {matrixData.level}
            </div>
            <div>
              <strong>Position:</strong> {matrixData.position}/{matrixData.spots}
            </div>
            <div>
              <strong>Downline Users:</strong> {matrixData.users.length}
            </div>
            <div style={{ marginTop: '1rem', fontSize: '0.9rem', opacity: 0.9 }}>
              {matrixData.users.map((u, i) => (
                <div key={i}>
                  Level {u.level}: {u.address} ({u.downline} downline)
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Commission Info */}
      <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
        <h4>Commission Distribution (50% Total)</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
          <div>Level 1: 10% 📊</div>
          <div>Level 2: 10% 📊</div>
          <div>Level 3: 10% 📊</div>
          <div>Level 4: 10% 📊</div>
          <div>Level 5: 10% 📊</div>
          <div style={{ fontWeight: 'bold', gridColumn: '1/3' }}>Total: 50% of commissions</div>
        </div>
      </div>
    </div>
  )
}
