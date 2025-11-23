'use client';

import { useState, useEffect } from 'react';
import { BinaryNode, BinaryConfig } from '@/lib/binaryConfiguration';

interface BinaryNodeDisplayProps {
  node: BinaryNode | null;
  config: BinaryConfig;
  autoFetch: boolean;
  onRefresh?: () => void;
}

export default function BinaryNodeDisplay({
  node,
  config,
  autoFetch,
  onRefresh,
}: BinaryNodeDisplayProps) {
  const [refreshing, setRefreshing] = useState(false);

  // Auto-fetch on interval
  useEffect(() => {
    if (!autoFetch || !onRefresh) return;

    const interval = setInterval(() => {
      setRefreshing(true);
      onRefresh();
      setTimeout(() => setRefreshing(false), 500);
    }, 5000); // Refresh every 5 seconds

    return () => clearInterval(interval);
  }, [autoFetch, onRefresh]);

  if (!node) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', textAlign: 'center', color: '#666' }}>
        Select a binary node to view details
      </div>
    );
  }

  // Determine eligibility
  const meetsLeftReq = node.personalLeftDirect !== undefined;
  const meetsRightReq = node.personalRightDirect !== undefined;
  const isEligible = meetsLeftReq && meetsRightReq;

  // Get DFS placement direction based on user's leg
  const dfsDirection = config.dfsRightLegFirst && config.placementStyle === 'DFS'
    ? node.placedInLeg === 'right'
      ? '👉 Right-First'
      : '👈 Left-First'
    : null;

  return (
    <div style={{ backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ backgroundColor: '#2d3748', color: 'white', padding: '15px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0 }}>🌳 Binary Node</h3>
            <p style={{ margin: '5px 0 0 0', fontSize: '12px', opacity: 0.8 }}>
              {node.address.slice(0, 10)}...{node.address.slice(-8)}
            </p>
          </div>
          {autoFetch && (
            <button
              onClick={onRefresh}
              style={{
                padding: '8px 12px',
                backgroundColor: refreshing ? '#7c3aed' : '#555',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              {refreshing ? '⟳ Refreshing...' : '⟳ Refresh'}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px' }}>
        {/* Eligibility Status */}
        <div
          style={{
            padding: '12px',
            backgroundColor: isEligible ? '#d1fae5' : '#fee2e2',
            border: `1px solid ${isEligible ? '#10b981' : '#ef4444'}`,
            borderRadius: '4px',
            marginBottom: '20px',
          }}
        >
          <strong>Status: {isEligible ? '✅ ELIGIBLE' : '❌ INELIGIBLE'}</strong>
          <p style={{ fontSize: '12px', margin: '5px 0 0 0' }}>
            {!meetsLeftReq && `Missing left position (need ${config.binaryEligibility.leftRequired})`}
            {!meetsRightReq && `Missing right position (need ${config.binaryEligibility.rightRequired})`}
            {isEligible && 'All eligibility requirements met'}
          </p>
        </div>

        {/* Two-Column Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          {/* LEFT SIDE */}
          <div>
            <h4 style={{ backgroundColor: '#e5e7eb', padding: '10px', borderRadius: '4px', marginBottom: '10px' }}>
              📍 Personal Positions
            </h4>

            {/* Left Child */}
            <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '4px', marginBottom: '10px', border: '1px solid #e5e7eb' }}>
              <strong>👈 Left Position:</strong>
              <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                {node.personalLeftDirect ? (
                  <>
                    {node.personalLeftDirect.slice(0, 10)}...
                    {node.personalLeftDirect.slice(-8)}
                  </>
                ) : (
                  <span style={{ color: '#dc3545' }}>Empty (Need {config.binaryEligibility.leftRequired})</span>
                )}
              </div>
            </div>

            {/* Right Child */}
            <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
              <strong>👉 Right Position:</strong>
              <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                {node.personalRightDirect ? (
                  <>
                    {node.personalRightDirect.slice(0, 10)}...
                    {node.personalRightDirect.slice(-8)}
                  </>
                ) : (
                  <span style={{ color: '#dc3545' }}>Empty (Need {config.binaryEligibility.rightRequired})</span>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div>
            <h4 style={{ backgroundColor: '#e5e7eb', padding: '10px', borderRadius: '4px', marginBottom: '10px' }}>
              👥 Team Counts (Total)
            </h4>

            {/* Total Left Count */}
            <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '4px', marginBottom: '10px', border: '1px solid #e5e7eb' }}>
              <strong>📊 Left Team:</strong>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#7c3aed', marginTop: '5px' }}>
                {node.totalLeftCount} members
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                Volume: {(node.totalLeftVolume / 10 ** 6).toFixed(2)} USDT
              </div>
            </div>

            {/* Total Right Count */}
            <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
              <strong>📊 Right Team:</strong>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#7c3aed', marginTop: '5px' }}>
                {node.totalRightCount} members
              </div>
              <div style={{ fontSize: '12px', color: '#666' }}>
                Volume: {(node.totalRightVolume / 10 ** 6).toFixed(2)} USDT
              </div>
            </div>
          </div>
        </div>

        {/* Matching Information */}
        <div style={{ backgroundColor: '#dbeafe', padding: '12px', borderRadius: '4px', marginBottom: '20px', border: '1px solid #3b82f6' }}>
          <h4 style={{ margin: '0 0 10px 0' }}>🔄 Matching Details</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', fontSize: '12px' }}>
            <div>
              <strong>Matched Pairs:</strong>
              <div style={{ color: '#7c3aed', fontWeight: 'bold' }}>{node.matchedPairs}</div>
            </div>
            <div>
              <strong>Volume Matched:</strong>
              <div style={{ color: '#7c3aed', fontWeight: 'bold' }}>
                {(node.matchedVolume / 10 ** 6).toFixed(2)} USDT
              </div>
            </div>
            <div>
              <strong>Daily Matches Used:</strong>
              <div style={{ color: node.dailyMatchesUsed >= config.dailyMatchingCap ? '#dc3545' : '#10b981', fontWeight: 'bold' }}>
                {node.dailyMatchesUsed} / {config.dailyMatchingCap}
              </div>
            </div>
            <div>
              <strong>Bubble Count:</strong>
              <div style={{ color: '#7c3aed', fontWeight: 'bold' }}>{node.bubble}</div>
            </div>
          </div>
        </div>

        {/* Matching Ratio Info */}
        <div style={{ backgroundColor: '#fef3c7', padding: '12px', borderRadius: '4px', border: '1px solid #f59e0b', fontSize: '12px' }}>
          <strong>ℹ️ Matching Ratio:</strong> {config.matchingRatio.left}L : {config.matchingRatio.right}R
          <br />
          <strong>💾 Placement Style:</strong> {config.placementStyle}
          {dfsDirection && (
            <>
              <br />
              <strong>📍 User Placement Direction:</strong> {dfsDirection}
            </>
          )}
          <br />
          <strong>🔄 Auto-Fetch:</strong> {config.autoFetchEnabled ? '✅ Enabled (5s interval)' : '❌ Disabled'}
        </div>
      </div>
    </div>
  );
}
