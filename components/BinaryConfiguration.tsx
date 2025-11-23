'use client';

import { useState } from 'react';
import {
  BinaryConfig,
  MATCHING_RATIO_PRESETS,
  DEFAULT_BINARY_CONFIG,
} from '@/lib/binaryConfiguration';

interface BinaryConfigurationProps {
  isAdmin: boolean;
  currentConfig: BinaryConfig;
  onUpdateConfig: (config: BinaryConfig) => void;
  onUpdateNodeDisplaySettings?: (settings: any) => void;
}

export default function BinaryConfiguration({
  isAdmin,
  currentConfig,
  onUpdateConfig,
  onUpdateNodeDisplaySettings,
}: BinaryConfigurationProps) {
  const [joiningAmount, setJoiningAmount] = useState(currentConfig.joiningAmount / 10 ** 6);
  const [directPercent, setDirectPercent] = useState(currentConfig.directSponsoringPercent);
  const [leftReq, setLeftReq] = useState(currentConfig.binaryEligibility.leftRequired);
  const [rightReq, setRightReq] = useState(currentConfig.binaryEligibility.rightRequired);
  const [selfSponsoring, setSelfSponsoring] = useState(
    currentConfig.binaryEligibility.selfSponsoringCompulsory
  );
  const [matchingLeft, setMatchingLeft] = useState(currentConfig.matchingRatio.left);
  const [matchingRight, setMatchingRight] = useState(currentConfig.matchingRatio.right);
  const [dailyCap, setDailyCap] = useState(currentConfig.dailyMatchingCap);
  const [placementStyle, setPlacementStyle] = useState<'DFS' | 'BFS'>(currentConfig.placementStyle);
  const [dfsRightLegFirst, setDfsRightLegFirst] = useState(currentConfig.dfsRightLegFirst);
  const [autoFetch, setAutoFetch] = useState(currentConfig.autoFetchEnabled);
  const [message, setMessage] = useState('');

  if (!isAdmin) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', color: '#dc3545' }}>
        🔒 Admin access required. Only contract owner can access binary configuration.
      </div>
    );
  }

  const handleSave = () => {
    const updatedConfig: BinaryConfig = {
      joiningAmount: joiningAmount * 10 ** 6,
      directSponsoringPercent: directPercent,
      binaryEligibility: {
        leftRequired: leftReq,
        rightRequired: rightReq,
        selfSponsoringCompulsory: selfSponsoring,
      },
      matchingRatio: {
        left: matchingLeft,
        right: matchingRight,
      },
      dailyMatchingCap: dailyCap,
      placementStyle,
      dfsRightLegFirst,
      autoFetchEnabled: autoFetch,
    };

    onUpdateConfig(updatedConfig);
    setMessage('✅ Binary configuration updated successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const applyPreset = (preset: (typeof MATCHING_RATIO_PRESETS)[0]) => {
    if (preset.label !== 'Custom') {
      setMatchingLeft(preset.left);
      setMatchingRight(preset.right);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '20px auto' }}>
      <div style={{ backgroundColor: '#2d3748', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h2>🎯 Binary Tree Configuration</h2>
        <p>Configure all binary structure parameters and matching rules</p>
      </div>

      {message && (
        <div style={{ padding: '12px', backgroundColor: '#d1fae5', border: '1px solid #10b981', borderRadius: '4px', marginBottom: '20px', color: '#065f46' }}>
          {message}
        </div>
      )}

      {/* Section 1: Joining & Sponsoring */}
      <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
        <h3>📝 Joining & Sponsoring</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Joining Amount */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Joining Amount (USDT)
            </label>
            <input
              type="number"
              value={joiningAmount}
              onChange={(e) => setJoiningAmount(parseFloat(e.target.value))}
              min="0.1"
              step="0.1"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            <p style={{ fontSize: '11px', color: '#666', marginTop: '5px' }}>
              Minimum amount required to join (excluding decimal places)
            </p>
          </div>

          {/* Direct Sponsoring % */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Direct Sponsoring Commission %
            </label>
            <input
              type="number"
              value={directPercent}
              onChange={(e) => setDirectPercent(parseInt(e.target.value))}
              min="0"
              max="100"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            <p style={{ fontSize: '11px', color: '#666', marginTop: '5px' }}>
              Commission paid to direct sponsor per transaction
            </p>
          </div>
        </div>
      </div>

      {/* Section 2: Binary Eligibility */}
      <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
        <h3>✅ Binary Eligibility Requirements</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
          {/* Left Requirement */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Left Position Required
            </label>
            <input
              type="number"
              value={leftReq}
              onChange={(e) => setLeftReq(parseInt(e.target.value))}
              min="0"
              max="10"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            <p style={{ fontSize: '11px', color: '#666', marginTop: '5px' }}>
              Minimum left positions needed
            </p>
          </div>

          {/* Right Requirement */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Right Position Required
            </label>
            <input
              type="number"
              value={rightReq}
              onChange={(e) => setRightReq(parseInt(e.target.value))}
              min="0"
              max="10"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            <p style={{ fontSize: '11px', color: '#666', marginTop: '5px' }}>
              Minimum right positions needed
            </p>
          </div>

          {/* Self-Sponsoring */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Self-Sponsoring
            </label>
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button
                onClick={() => setSelfSponsoring(true)}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: selfSponsoring ? '#10b981' : '#e5e7eb',
                  color: selfSponsoring ? 'white' : '#666',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ✅ Required
              </button>
              <button
                onClick={() => setSelfSponsoring(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: !selfSponsoring ? '#ef4444' : '#e5e7eb',
                  color: !selfSponsoring ? 'white' : '#666',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ❌ Optional
              </button>
            </div>
            <p style={{ fontSize: '11px', color: '#666', marginTop: '8px' }}>
              {selfSponsoring ? 'User must sponsor themselves' : 'User can be sponsored by others'}
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Matching Ratio */}
      <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
        <h3>🔄 Matching Ratio (Left:Right)</h3>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
            Presets:
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px', marginBottom: '15px' }}>
            {MATCHING_RATIO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                onClick={() => applyPreset(preset)}
                style={{
                  padding: '10px',
                  backgroundColor: matchingLeft === preset.left && matchingRight === preset.right ? '#7c3aed' : '#e5e7eb',
                  color: matchingLeft === preset.left && matchingRight === preset.right ? 'white' : '#333',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '12px',
                }}
                title={preset.description}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Left Ratio */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Left Ratio
            </label>
            <input
              type="number"
              value={matchingLeft}
              onChange={(e) => setMatchingLeft(parseInt(e.target.value))}
              min="1"
              max="10"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
          </div>

          {/* Right Ratio */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Right Ratio
            </label>
            <input
              type="number"
              value={matchingRight}
              onChange={(e) => setMatchingRight(parseInt(e.target.value))}
              min="1"
              max="10"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
          </div>
        </div>

        <p style={{ fontSize: '12px', color: '#666', marginTop: '10px', padding: '10px', backgroundColor: '#fff', borderRadius: '4px' }}>
          Matching Formula: {matchingLeft} left + {matchingRight} right = 1 pair
        </p>
      </div>

      {/* Section 4: Daily Matching Cap */}
      <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
        <h3>📅 Daily Matching Cap</h3>

        <div style={{ maxWidth: '300px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            Max Matches Per Day
          </label>
          <input
            type="number"
            value={dailyCap}
            onChange={(e) => setDailyCap(parseInt(e.target.value))}
            min="1"
            max="1000"
            style={{
              width: '100%',
              padding: '10px',
                border: '1px solid #ddd',
              borderRadius: '4px',
            }}
          />
          <p style={{ fontSize: '11px', color: '#666', marginTop: '5px' }}>
            Maximum matching transactions allowed per user per day
          </p>
        </div>
      </div>

      {/* Section 5: Placement Style */}
      <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
        <h3>🌳 Binary Placement Style</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          {/* DFS */}
          <button
            onClick={() => setPlacementStyle('DFS')}
            style={{
              padding: '15px',
              backgroundColor: placementStyle === 'DFS' ? '#7c3aed' : '#e5e7eb',
              color: placementStyle === 'DFS' ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
              textAlign: 'left',
            }}
          >
            <div style={{ fontSize: '14px', marginBottom: '5px' }}>📊 DFS (Depth-First)</div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>
              Left-first placement, balanced tree building
            </div>
          </button>

          {/* BFS */}
          <button
            onClick={() => setPlacementStyle('BFS')}
            style={{
              padding: '15px',
              backgroundColor: placementStyle === 'BFS' ? '#7c3aed' : '#e5e7eb',
              color: placementStyle === 'BFS' ? 'white' : '#333',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
              textAlign: 'left',
            }}
          >
            <div style={{ fontSize: '14px', marginBottom: '5px' }}>🌍 BFS (Breadth-First)</div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>
              First-available-spot, fair distribution
            </div>
          </button>
        </div>

        {/* DFS Right-Leg-First Option */}
        {placementStyle === 'DFS' && (
          <div style={{ backgroundColor: '#dbeafe', padding: '12px', borderRadius: '4px', border: '1px solid #3b82f6' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                onClick={() => setDfsRightLegFirst(!dfsRightLegFirst)}
                style={{
                  width: '60px',
                  height: '30px',
                  backgroundColor: dfsRightLegFirst ? '#10b981' : '#d1d5db',
                  border: 'none',
                  borderRadius: '15px',
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: '26px',
                    height: '26px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    position: 'absolute',
                    top: '2px',
                    left: dfsRightLegFirst ? '32px' : '2px',
                    transition: 'left 0.3s',
                  }}
                />
              </button>
              <div>
                <strong>🔄 Right-Leg-First: {dfsRightLegFirst ? '✅ Enabled' : '❌ Disabled'}</strong>
                <p style={{ fontSize: '12px', color: '#666', margin: '3px 0 0 0' }}>
                  If user placed in right leg, place their children right-first (instead of left-first)
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 6: Auto-Fetch Settings */}
      <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e5e7eb' }}>
        <h3>⚡ Real-Time Updates</h3>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={() => setAutoFetch(!autoFetch)}
            style={{
              width: '60px',
              height: '30px',
              backgroundColor: autoFetch ? '#10b981' : '#d1d5db',
              border: 'none',
              borderRadius: '15px',
              cursor: 'pointer',
              position: 'relative',
            }}
          >
            <div
              style={{
                width: '26px',
                height: '26px',
                backgroundColor: 'white',
                borderRadius: '12px',
                position: 'absolute',
                top: '2px',
                left: autoFetch ? '32px' : '2px',
                transition: 'left 0.3s',
              }}
            />
          </button>
          <div>
            <strong>{autoFetch ? '✅ Enabled' : '❌ Disabled'}</strong>
            <p style={{ fontSize: '12px', color: '#666', margin: '3px 0 0 0' }}>
              Auto-fetch binary node data after new joining
            </p>
          </div>
        </div>
      </div>

      {/* Summary Box */}
      <div style={{ backgroundColor: '#dbeafe', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '2px solid #3b82f6' }}>
        <h4>📋 Configuration Summary</h4>
        <ul style={{ fontSize: '13px', color: '#333', margin: '10px 0', paddingLeft: '20px' }}>
          <li>Joining: {joiningAmount} USDT</li>
          <li>Direct Commission: {directPercent}%</li>
          <li>Eligibility: {leftReq}L + {rightReq}R {selfSponsoring ? '(Self-sponsoring required)' : ''}</li>
          <li>Matching: {matchingLeft}:{matchingRight}</li>
          <li>Daily Cap: {dailyCap} matches/day</li>
          <li>Placement: {placementStyle} {placementStyle === 'DFS' && dfsRightLegFirst ? '(Right-leg-first enabled)' : ''}</li>
          <li>Auto-Fetch: {autoFetch ? 'Enabled' : 'Disabled'}</li>
        </ul>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        style={{
          width: '100%',
          padding: '15px',
          backgroundColor: '#7c3aed',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '16px',
          fontWeight: 'bold',
        }}
      >
        💾 Save Binary Configuration
      </button>
    </div>
  );
}
