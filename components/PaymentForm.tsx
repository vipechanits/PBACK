'use client'

import { useState } from 'react'
import { calculateCommissions, formatCommissionBreakdown } from '@/lib/commissionCalculator'

interface PaymentFormProps {
  type: 'direct' | 'distribute'
}

export default function PaymentForm({ type }: PaymentFormProps) {
  const [formData, setFormData] = useState({
    amount: '',
    referrer: '',
    hasBinaryMatch: false,
    isTopReferral: false
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [breakdown, setBreakdown] = useState(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type: inputType } = e.target
    if (inputType === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData({ ...formData, [name]: checked })
      
      // Recalculate breakdown when checkboxes change
      if (formData.amount) {
        try {
          const bd = calculateCommissions(
            parseFloat(formData.amount),
            name === 'hasBinaryMatch' ? checked : formData.hasBinaryMatch,
            name === 'isTopReferral' ? checked : formData.isTopReferral
          )
          setBreakdown(bd)
        } catch (err) {
          setMessage(`Error: ${err.message}`)
        }
      }
    } else {
      setFormData({ ...formData, [name]: value })
      
      // Recalculate breakdown when amount changes
      if (name === 'amount' && value) {
        try {
          const bd = calculateCommissions(
            parseFloat(value),
            formData.hasBinaryMatch,
            formData.isTopReferral
          )
          setBreakdown(bd)
        } catch (err) {
          setMessage(`Error: ${err.message}`)
        }
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (!formData.amount || parseFloat(formData.amount) < 10) {
        throw new Error('Minimum transaction is 10 USDT')
      }

      // Simulate blockchain interaction
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      setMessage(`✓ Payment of $${formData.amount} USDT processed successfully!`)
      setFormData({
        amount: '',
        referrer: '',
        hasBinaryMatch: false,
        isTopReferral: false
      })
      setBreakdown(null)
    } catch (err) {
      setMessage(`✗ ${err.message || 'Transaction failed. Please try again.'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '700px', margin: '2rem auto' }}>
      <div className="form-group">
        <label>Amount (USDT) - Minimum 10 USDT</label>
        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          placeholder="Enter amount (min 10 USDT)"
          step="0.1"
          min="10"
          required
        />
      </div>

      <div className="form-group">
        <label>Referrer Address</label>
        <input
          type="text"
          name="referrer"
          value={formData.referrer}
          onChange={handleChange}
          placeholder="0x... (optional)"
        />
      </div>

      <div style={{ margin: '1.5rem 0', padding: '1rem', background: '#f5f5f5', borderRadius: '5px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.8rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            name="hasBinaryMatch"
            checked={formData.hasBinaryMatch}
            onChange={handleChange}
          />
          <span>✓ I have 1:1 Binary Match (Left + Right)</span>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            name="isTopReferral"
            checked={formData.isTopReferral}
            onChange={handleChange}
          />
          <span>⭐ Top Referral Status</span>
        </label>
      </div>

      {breakdown && (
        <div style={{
          margin: '1.5rem 0',
          padding: '1rem',
          background: '#e8f4f8',
          borderRadius: '5px',
          border: '2px solid #667eea',
          fontFamily: 'monospace',
          fontSize: '0.9rem',
          whiteSpace: 'pre-wrap',
          color: '#333'
        }}>
          <strong>💰 Commission Breakdown:</strong>
          {'\n'}
          Transaction: ${breakdown.totalAmount}
          {'\n'}├─ Direct Referral (20%): ${breakdown.directCommission.toFixed(2)}
          {'\n'}├─ Binary Commission (20%): ${breakdown.binaryCommission.toFixed(2)} {breakdown.binaryCommission > 0 ? '✓' : '(need 1:1 match)'}
          {'\n'}├─ 5-Level Matrix (50%): ${breakdown.matrixCommission.toFixed(2)}
          {'\n'}│  ├─ Level 1: ${breakdown.matrixPerLevel[0].toFixed(2)}
          {'\n'}│  ├─ Level 2: ${breakdown.matrixPerLevel[1].toFixed(2)}
          {'\n'}│  ├─ Level 3: ${breakdown.matrixPerLevel[2].toFixed(2)}
          {'\n'}│  ├─ Level 4: ${breakdown.matrixPerLevel[3].toFixed(2)}
          {'\n'}│  └─ Level 5: ${breakdown.matrixPerLevel[4].toFixed(2)}
          {'\n'}└─ Top Referral Reward (10%): ${breakdown.topReferralCommission.toFixed(2)} {breakdown.topReferralCommission > 0 ? '✓' : '(not top referrer)'}
          {'\n\n'}
          <strong>Total Distributed: ${(breakdown.directCommission + breakdown.binaryCommission + breakdown.matrixCommission + breakdown.topReferralCommission).toFixed(2)}</strong>
        </div>
      )}

      <button type="submit" className="submit-btn" disabled={loading}>
        {loading ? '⏳ Processing...' : '💳 Process Payment'}
      </button>

      {message && (
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          borderRadius: '5px',
          background: message.includes('✓') ? '#d4edda' : '#f8d7da',
          color: message.includes('✓') ? '#155724' : '#721c24'
        }}>
          {message}
        </div>
      )}
    </form>
  )
}
