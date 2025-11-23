'use client'

import { useState, useEffect } from 'react'
import {
  calculateUserBinaryStats,
  formatUserStats,
  compareBinaryTeams,
  UserBinaryStats,
  DirectReferral,
  BinaryTreeMember,
} from '@/lib/userAccountStats'

interface UserAccountStatsProps {
  userAddress: string
  isConnected: boolean
}

export default function UserAccountStats({ userAddress, isConnected }: UserAccountStatsProps) {
  const [stats, setStats] = useState<UserBinaryStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isConnected || !userAddress) {
      setLoading(false)
      return
    }

    // Mock data for demonstration
    const mockTree = new Map<string, BinaryTreeMember>([
      [
        userAddress,
        {
          address: userAddress,
          leftChild: '0x1111',
          rightChild: '0x2222',
          volume: 100,
          joinDate: Date.now(),
        },
      ],
      [
        '0x1111',
        {
          address: '0x1111',
          leftChild: '0x1111a',
          rightChild: null,
          volume: 50,
          joinDate: Date.now(),
        },
      ],
      [
        '0x2222',
        {
          address: '0x2222',
          leftChild: null,
          rightChild: '0x2222b',
          volume: 75,
          joinDate: Date.now(),
        },
      ],
      [
        '0x1111a',
        {
          address: '0x1111a',
          volume: 25,
          joinDate: Date.now(),
        },
      ],
      [
        '0x2222b',
        {
          address: '0x2222b',
          volume: 30,
          joinDate: Date.now(),
        },
      ],
    ])

    const mockReferrals: DirectReferral[] = [
      {
        address: '0x1111',
        joinDate: Date.now(),
        totalVolume: 50,
        isActive: true,
      },
      {
        address: '0x2222',
        joinDate: Date.now(),
        totalVolume: 75,
        isActive: true,
      },
      {
        address: '0x3333',
        joinDate: Date.now(),
        totalVolume: 40,
        isActive: true,
      },
    ]

    const userStats = calculateUserBinaryStats(userAddress, mockTree, mockReferrals)
    setStats(userStats)
    setLoading(false)
  }, [userAddress, isConnected])

  if (!isConnected) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
        <p>Connect your wallet to view account statistics</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p>Loading statistics...</p>
      </div>
    )
  }

  if (!stats) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: '#e74c3c' }}>
        <p>Error loading statistics. Please try again.</p>
      </div>
    )
  }

  const comparison = compareBinaryTeams(stats)

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f0f4ff', borderRadius: '8px' }}>
        <h3 style={{ color: '#667eea', margin: '0 0 0.5rem 0' }}>📊 Your Account Overview</h3>
        <p style={{ color: '#666', margin: 0 }}>Wallet: {userAddress.slice(0, 10)}...{userAddress.slice(-8)}</p>
      </div>

      {/* Direct Sponsoring Section */}
      <div
        style={{
          marginBottom: '2rem',
          padding: '1.5rem',
          background: '#fff9e6',
          border: '2px solid #f39c12',
          borderRadius: '8px',
        }}
      >
        <h4 style={{ color: '#f39c12', marginTop: 0 }}>👥 Direct Sponsoring Income</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <p style={{ color: '#666', fontSize: '0.9rem', margin: '0 0 0.3rem 0' }}>
              Direct Referrals
            </p>
            <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#f39c12', margin: 0 }}>
              {stats.directRefCount}
            </p>
          </div>
          <div>
            <p style={{ color: '#666', fontSize: '0.9rem', margin: '0 0 0.3rem 0' }}>
              Direct Income
            </p>
            <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#f39c12', margin: 0 }}>
              ${(stats.directIncome / 1e6).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Binary Tree Stats */}
      <div
        style={{
          marginBottom: '2rem',
          padding: '1.5rem',
          background: '#e8f5e9',
          border: '2px solid #27ae60',
          borderRadius: '8px',
        }}
      >
        <h4 style={{ color: '#27ae60', marginTop: 0 }}>🌳 Binary Tree Structure</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <p style={{ color: '#666', fontSize: '0.85rem', margin: '0 0 0.3rem 0' }}>Total Members</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27ae60', margin: 0 }}>
              {stats.totalBinaryMembers}
            </p>
          </div>
          <div>
            <p style={{ color: '#666', fontSize: '0.85rem', margin: '0 0 0.3rem 0' }}>
              Total Volume
            </p>
            <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#27ae60', margin: 0 }}>
              ${(stats.totalBinaryVolume / 1e6).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Left vs Right Comparison */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {/* Left Team */}
          <div style={{ padding: '1rem', background: '#ffffff', borderRadius: '6px', border: '1px solid #c8e6c9' }}>
            <h5 style={{ color: '#1976d2', margin: '0 0 0.5rem 0' }}>👈 Left Team</h5>
            <div style={{ fontSize: '0.85rem', color: '#555' }}>
              <p style={{ margin: '0.3rem 0' }}>
                <strong>Members:</strong> {stats.leftTeamCount}
              </p>
              <p style={{ margin: '0.3rem 0' }}>
                <strong>Volume:</strong> ${(stats.leftTeamVolume / 1e6).toFixed(2)}
              </p>
              <p style={{ margin: '0.3rem 0' }}>
                <strong>Direct Children:</strong> {stats.leftTeamChildren}
              </p>
              <p style={{ margin: '0.3rem 0' }}>
                <strong>Spill Income:</strong> ${(stats.leftTeamSpill / 1e6).toFixed(2)}
              </p>
            </div>
          </div>

          {/* Right Team */}
          <div style={{ padding: '1rem', background: '#ffffff', borderRadius: '6px', border: '1px solid #c8e6c9' }}>
            <h5 style={{ color: '#d32f2f', margin: '0 0 0.5rem 0' }}>👉 Right Team</h5>
            <div style={{ fontSize: '0.85rem', color: '#555' }}>
              <p style={{ margin: '0.3rem 0' }}>
                <strong>Members:</strong> {stats.rightTeamCount}
              </p>
              <p style={{ margin: '0.3rem 0' }}>
                <strong>Volume:</strong> ${(stats.rightTeamVolume / 1e6).toFixed(2)}
              </p>
              <p style={{ margin: '0.3rem 0' }}>
                <strong>Direct Children:</strong> {stats.rightTeamChildren}
              </p>
              <p style={{ margin: '0.3rem 0' }}>
                <strong>Spill Income:</strong> ${(stats.rightTeamSpill / 1e6).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Team Balance Status */}
        <div style={{ marginTop: '1rem', padding: '0.8rem', background: '#fff3e0', borderRadius: '6px' }}>
          <p style={{ margin: 0, color: '#e65100', fontSize: '0.9rem' }}>
            <strong>💡 {comparison.recommendation}</strong>
          </p>
        </div>
      </div>

      {/* Spill & Upline Section */}
      <div
        style={{
          marginBottom: '2rem',
          padding: '1.5rem',
          background: '#f3e5f5',
          border: '2px solid #9c27b0',
          borderRadius: '8px',
        }}
      >
        <h4 style={{ color: '#9c27b0', marginTop: 0 }}>📤 Spill from Upline</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <p style={{ color: '#666', fontSize: '0.9rem', margin: '0 0 0.3rem 0' }}>
              Upline Members Contributing
            </p>
            <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#9c27b0', margin: 0 }}>
              {stats.uplineSpillCount}
            </p>
          </div>
          <div>
            <p style={{ color: '#666', fontSize: '0.9rem', margin: '0 0 0.3rem 0' }}>
              Total Spill Income
            </p>
            <p style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#9c27b0', margin: 0 }}>
              ${(stats.uplineSpillIncome / 1e6).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Match Status */}
      <div
        style={{
          padding: '1.5rem',
          background:
            stats.binaryMatchEligible ?
              '#e8f5e9' : '#ffebee',
          border: `2px solid ${stats.binaryMatchEligible ? '#27ae60' : '#e74c3c'}`,
          borderRadius: '8px',
        }}
      >
        <h4
          style={{
            color: stats.binaryMatchEligible ? '#27ae60' : '#e74c3c',
            marginTop: 0,
          }}
        >
          {stats.binaryMatchEligible ? '✅ BINARY MATCHED' : '❌ NOT MATCHED'}
        </h4>
        <p style={{ color: '#555', margin: 0 }}>
          {stats.binaryMatchEligible
            ? 'Your left and right teams are active. You are earning binary commissions!'
            : 'You need both left (1) and right (1) team members to earn binary commissions.'}
        </p>
      </div>
    </div>
  )
}
