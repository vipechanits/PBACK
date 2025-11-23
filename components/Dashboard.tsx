'use client'

import { useState } from 'react'
import PaymentForm from './PaymentForm'
import TransactionHistory from './TransactionHistory'
import BinaryManagement from './BinaryManagement'
import BinaryPlacement from './BinaryPlacement'
import ReEntryManagement from './ReEntryManagement'
import UserAccountStats from './UserAccountStats'

interface DashboardProps {
  walletConnected: boolean
  userAddress?: string
  onConnect: () => void
}

export default function Dashboard({ walletConnected, userAddress = '', onConnect }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'account' | 'pay' | 'distribute' | 'stats' | 'binary' | 'placement' | 'reentry'>('account')
  const [stats, setStats] = useState({
    directIncome: '0',
    binaryIncome: '0',
    matrixLevel1: '0',
    matrixLevel2: '0',
    matrixLevel3: '0',
    matrixLevel4: '0',
    matrixLevel5: '0',
    topReferralIncome: '0',
    totalCommissions: '0',
    totalTransactions: 0
  })

  return (
    <div className="dashboard" id="dashboard">
      <h2>💼 DeFi Dashboard</h2>
      
      {!walletConnected ? (
        <div className="wallet-connect">
          <p>Please connect your wallet to use the dashboard</p>
          <button onClick={onConnect}>Connect MetaMask</button>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: '2rem', borderBottom: '2px solid #667eea', paddingBottom: '1rem' }}>
            <button
              onClick={() => setActiveTab('account')}
              style={{
                marginRight: '1rem',
                padding: '0.7rem 1.5rem',
                background: activeTab === 'account' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'account' ? 'white' : '#333',
                borderRadius: '5px',
                fontWeight: 'bold'
              }}
            >
              👤 My Account
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              style={{
                marginRight: '1rem',
                padding: '0.7rem 1.5rem',
                background: activeTab === 'stats' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'stats' ? 'white' : '#333',
                borderRadius: '5px',
                fontWeight: 'bold'
              }}
            >
              📊 Statistics
            </button>
            <button
              onClick={() => setActiveTab('pay')}
              style={{
                marginRight: '1rem',
                padding: '0.7rem 1.5rem',
                background: activeTab === 'pay' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'pay' ? 'white' : '#333',
                borderRadius: '5px',
                fontWeight: 'bold'
              }}
            >
              💳 Direct Payment
            </button>
            <button
              onClick={() => setActiveTab('distribute')}
              style={{
                marginRight: '1rem',
                padding: '0.7rem 1.5rem',
                background: activeTab === 'distribute' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'distribute' ? 'white' : '#333',
                borderRadius: '5px',
                fontWeight: 'bold'
              }}
            >
              🔄 Auto Distribute
            </button>
            <button
              onClick={() => setActiveTab('binary')}
              style={{
                marginRight: '1rem',
                padding: '0.7rem 1.5rem',
                background: activeTab === 'binary' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'binary' ? 'white' : '#333',
                borderRadius: '5px',
                fontWeight: 'bold'
              }}
            >
              🎯 Binary Structure
            </button>
            <button
              onClick={() => setActiveTab('placement')}
              style={{
                marginRight: '1rem',
                padding: '0.7rem 1.5rem',
                background: activeTab === 'placement' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'placement' ? 'white' : '#333',
                borderRadius: '5px',
                fontWeight: 'bold'
              }}
            >
              🌳 DFS Placement
            </button>
            <button
              onClick={() => setActiveTab('reentry')}
              style={{
                padding: '0.7rem 1.5rem',
                background: activeTab === 'reentry' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'reentry' ? 'white' : '#333',
                borderRadius: '5px',
                fontWeight: 'bold'
              }}
            >
              ♻️ Re-Entry Cycles
            </button>
          </div>

          {activeTab === 'account' && (
            <UserAccountStats userAddress={userAddress} isConnected={walletConnected} />
          )}

          {activeTab === 'stats' && (
            <>
              <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f9f9f9', borderRadius: '8px', border: '2px solid #667eea' }}>
                <h3 style={{ color: '#667eea', marginBottom: '0.5rem' }}>💰 Total Commissions Earned</h3>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>${stats.totalCommissions}</p>
              </div>
              <h4 style={{ marginTop: '1.5rem', marginBottom: '1rem', color: '#333' }}>📊 Commission Breakdown</h4>
              <div className="stats-grid">
                <div className="stat-box">
                  <h4>Direct Referral (20%)</h4>
                  <p>${stats.directIncome}</p>
                </div>
                <div className="stat-box">
                  <h4>Binary Commission (20%)</h4>
                  <p>${stats.binaryIncome}</p>
                  <small style={{ fontSize: '0.7rem', marginTop: '0.5rem' }}>1:1 Matching</small>
                </div>
                <div className="stat-box">
                  <h4>Top Referral (10%)</h4>
                  <p>${stats.topReferralIncome}</p>
                </div>
              </div>
              <h4 style={{ marginTop: '1.5rem', marginBottom: '1rem', color: '#333' }}>🌳 5-Level Matrix Income (50%)</h4>
              <div className="stats-grid">
                <div className="stat-box">
                  <h4>Level 1</h4>
                  <p>${stats.matrixLevel1}</p>
                </div>
                <div className="stat-box">
                  <h4>Level 2</h4>
                  <p>${stats.matrixLevel2}</p>
                </div>
                <div className="stat-box">
                  <h4>Level 3</h4>
                  <p>${stats.matrixLevel3}</p>
                </div>
                <div className="stat-box">
                  <h4>Level 4</h4>
                  <p>${stats.matrixLevel4}</p>
                </div>
                <div className="stat-box">
                  <h4>Level 5</h4>
                  <p>${stats.matrixLevel5}</p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'pay' && <PaymentForm type="direct" />}
          {activeTab === 'distribute' && <PaymentForm type="distribute" />}
          {activeTab === 'binary' && <BinaryManagement />}
          {activeTab === 'placement' && <BinaryPlacement />}
          {activeTab === 'reentry' && <ReEntryManagement />}

          <TransactionHistory />
        </>
      )}
    </div>
  )
}
