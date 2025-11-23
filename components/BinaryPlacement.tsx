'use client'

import { useState } from 'react'

interface PlacementStep {
  step: number
  description: string
  position?: 'left' | 'right'
  completed: boolean
}

export default function BinaryPlacement() {
  const [sponsorAddress, setSponsorAddress] = useState('')
  const [placementSteps, setPlacementSteps] = useState<PlacementStep[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleFindNextPosition = async () => {
    if (!sponsorAddress) {
      setMessage('Enter sponsor address')
      return
    }
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 800))
      // Simulate DFS placement finding
      const steps: PlacementStep[] = [
        { step: 1, description: 'Check LEFT position', position: 'left', completed: true },
        { step: 2, description: 'LEFT EMPTY → Place here!', position: 'left', completed: true },
      ]
      setPlacementSteps(steps)
      setMessage('✓ Next position: LEFT (Step 1)')
    } catch (err) {
      setMessage('✗ Error finding position')
    } finally {
      setLoading(false)
    }
  }

  const handleSimulatePlacement = async () => {
    if (!sponsorAddress) {
      setMessage('Enter sponsor address')
      return
    }
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 1000))
      // Simulate DFS with both positions filled
      const steps: PlacementStep[] = [
        { step: 1, description: 'Check LEFT position', position: 'left', completed: true },
        { step: 2, description: 'LEFT FILLED → Check RIGHT', position: 'right', completed: true },
        { step: 3, description: 'RIGHT FILLED → Recurse to LEFT subtree (DFS)', position: 'left', completed: true },
        { step: 4, description: 'Found empty position in LEFT subtree', position: 'left', completed: true },
      ]
      setPlacementSteps(steps)
      setMessage('✓ DFS found placement at depth 2, LEFT subtree')
    } catch (err) {
      setMessage('✗ Error simulating')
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
      <h3 style={{ marginBottom: '1.5rem' }}>🌳 DFS Binary Placement Logic</h3>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '1.5rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Find Next Position */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
          <h4 style={{ marginBottom: '1rem' }}>🔍 Find Next Position</h4>
          <input
            type="text"
            placeholder="Sponsor Address"
            value={sponsorAddress}
            onChange={(e) => setSponsorAddress(e.target.value)}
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
            onClick={handleFindNextPosition}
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
            {loading ? '⏳ Searching...' : '🔎 Find Position'}
          </button>
        </div>

        {/* Simulate DFS */}
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1.5rem', borderRadius: '8px' }}>
          <h4 style={{ marginBottom: '1rem' }}>🔄 Simulate DFS</h4>
          <p style={{ fontSize: '0.9rem', marginBottom: '1rem', opacity: 0.9 }}>
            Simulate finding position with both sides filled (recurse to left subtree)
          </p>
          <button
            onClick={handleSimulatePlacement}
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
            {loading ? '⏳ Simulating...' : '⚙️ Run DFS'}
          </button>
        </div>
      </div>

      {/* DFS Steps Visualization */}
      {placementSteps.length > 0 && (
        <div
          style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '1.5rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
          }}
        >
          <h4 style={{ marginBottom: '1rem' }}>📊 DFS Traversal Steps</h4>
          <div style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>
            {placementSteps.map((step, idx) => (
              <div
                key={idx}
                style={{
                  padding: '0.8rem',
                  marginBottom: '0.5rem',
                  background: step.completed ? 'rgba(100, 255, 100, 0.2)' : 'rgba(255, 200, 100, 0.2)',
                  border: step.completed ? '2px solid #64ff64' : '2px solid #ffc864',
                  borderRadius: '5px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>
                  {step.completed ? '✓' : '○'} Step {step.step}: {step.description}
                </span>
                {step.position && (
                  <span
                    style={{
                      background: step.position === 'left' ? 'rgba(100, 150, 255, 0.3)' : 'rgba(255, 150, 100, 0.3)',
                      padding: '0.3rem 0.8rem',
                      borderRadius: '3px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                    }}
                  >
                    {step.position.toUpperCase()}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DFS Algorithm Info */}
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
        <h5 style={{ marginBottom: '0.5rem' }}>🔑 DFS Placement Algorithm (Left-First):</h5>
        <ol style={{ margin: '0.5rem 0 0 1.5rem', padding: 0 }}>
          <li style={{ marginBottom: '0.3rem' }}>
            <strong>Step 1:</strong> Check LEFT position - if empty, PLACE HERE
          </li>
          <li style={{ marginBottom: '0.3rem' }}>
            <strong>Step 2:</strong> If LEFT filled, check RIGHT - if empty, PLACE HERE (achieve 1:1)
          </li>
          <li style={{ marginBottom: '0.3rem' }}>
            <strong>Step 3:</strong> If BOTH filled, recurse to LEFT subtree (DFS)
          </li>
          <li>Repeat until finding empty position - automatic optimal tree building</li>
        </ol>
      </div>

      {/* Tree Balance Info */}
      <div
        style={{
          background: 'rgba(100, 255, 150, 0.2)',
          padding: '1rem',
          borderRadius: '8px',
          border: '2px solid rgba(100, 255, 150, 0.5)',
          fontSize: '0.9rem',
        }}
      >
        <h5 style={{ marginBottom: '0.5rem' }}>⚖️ Benefits of DFS Placement:</h5>
        <ul style={{ margin: '0.5rem 0 0 1.5rem', padding: 0 }}>
          <li>✓ Automatic optimal tree structure</li>
          <li>✓ No manual position management needed</li>
          <li>✓ Ensures 1:1 matching quickly (left + right)</li>
          <li>✓ Minimizes tree depth - balanced growth</li>
          <li>✓ Fair position distribution across team</li>
        </ul>
      </div>

      {message && (
        <div
          style={{
            marginTop: '1rem',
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
