'use client';

import { useState } from 'react';

interface AdminPanelProps {
  isAdmin: boolean;
  creatorWallet: string;
  topReferrerThreshold: number;
  onUpdateSettings: (settings: AdminSettings) => void;
  onSetTopReferrer: (address: string, isTopReferrer: boolean) => void;
  onPauseContract: () => void;
  onUnpauseContract: () => void;
}

interface AdminSettings {
  creatorWallet: string;
  rootSponsoringWallet?: string;
  rootWalletCapturesDirectIncome?: boolean;
  rootWalletCapturesBinaryIncome?: boolean;
  topReferrerThreshold: number;
  directPercent?: number;
  binaryPercent?: number;
  matrixPercent?: number;
  topReferralPercent?: number;
}

export default function AdminPanel({
  isAdmin,
  creatorWallet,
  topReferrerThreshold,
  onUpdateSettings,
  onSetTopReferrer,
  onPauseContract,
  onUnpauseContract,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'settings' | 'topReferrers' | 'commissions' | 'security'>('settings');
  const [newCreatorWallet, setNewCreatorWallet] = useState(creatorWallet);
  const [newThreshold, setNewThreshold] = useState(topReferrerThreshold);
  const [topReferrerAddress, setTopReferrerAddress] = useState('');
  const [topReferrerStatus, setTopReferrerStatus] = useState(true);
  const [directPercent, setDirectPercent] = useState(20);
  const [binaryPercent, setBinaryPercent] = useState(20);
  const [matrixPercent, setMatrixPercent] = useState(50);
  const [topReferralPercent, setTopReferralPercent] = useState(10);
  const [contractPaused, setContractPaused] = useState(false);
  const [rootSponsoringWallet, setRootSponsoringWallet] = useState('');
  const [rootWalletCapturesDirectIncome, setRootWalletCapturesDirectIncome] = useState(true);
  const [rootWalletCapturesBinaryIncome, setRootWalletCapturesBinaryIncome] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('');

  if (!isAdmin) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px', color: '#dc3545' }}>
        🔒 Admin access required. Only contract owner can access this panel.
      </div>
    );
  }

  const handleUpdateSettings = () => {
    onUpdateSettings({
      creatorWallet: newCreatorWallet,
      rootSponsoringWallet,
      rootWalletCapturesDirectIncome,
      rootWalletCapturesBinaryIncome,
      topReferrerThreshold: newThreshold,
      directPercent,
      binaryPercent,
      matrixPercent,
      topReferralPercent,
    });
    setUpdateMessage('✅ Settings updated successfully!');
    setTimeout(() => setUpdateMessage(''), 3000);
  };

  const handleSetTopReferrer = () => {
    if (!topReferrerAddress) {
      setUpdateMessage('❌ Please enter a wallet address');
      return;
    }
    onSetTopReferrer(topReferrerAddress, topReferrerStatus);
    setUpdateMessage(
      topReferrerStatus
        ? `✅ ${topReferrerAddress.slice(0, 6)}... marked as top referrer`
        : `✅ ${topReferrerAddress.slice(0, 6)}... removed from top referrers`
    );
    setTopReferrerAddress('');
    setTimeout(() => setUpdateMessage(''), 3000);
  };

  const handleTogglePause = () => {
    if (contractPaused) {
      onUnpauseContract();
      setUpdateMessage('✅ Contract unpaused');
    } else {
      onPauseContract();
      setUpdateMessage('⚠️ Contract paused');
    }
    setContractPaused(!contractPaused);
    setTimeout(() => setUpdateMessage(''), 3000);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '20px auto' }}>
      <div style={{ backgroundColor: '#2d3748', color: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h2>🔐 Admin Control Panel</h2>
        <p>Manage PBACK platform settings, top referrers, and emergency controls</p>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '2px solid #e0e0e0', flexWrap: 'wrap' }}>
        {(['settings', 'topReferrers', 'commissions', 'security', 'rootWallet'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            style={{
              padding: '12px 20px',
              backgroundColor: activeTab === tab ? '#7c3aed' : 'transparent',
              color: activeTab === tab ? 'white' : '#666',
              border: 'none',
              borderBottom: activeTab === tab ? '3px solid #7c3aed' : 'none',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: activeTab === tab ? 'bold' : 'normal',
              transition: 'all 0.3s ease',
            }}
          >
            {tab === 'settings' && '⚙️ General Settings'}
            {tab === 'topReferrers' && '⭐ Top Referrers'}
            {tab === 'commissions' && '💰 Commission Setup'}
            {tab === 'security' && '🔒 Security'}
          </button>
        ))}
      </div>

      {/* Update Message */}
      {updateMessage && (
        <div style={{ padding: '12px', backgroundColor: '#f0f7ff', borderLeft: '4px solid #7c3aed', marginBottom: '20px', borderRadius: '4px' }}>
          {updateMessage}
        </div>
      )}

      {/* GENERAL SETTINGS TAB */}
      {activeTab === 'settings' && (
        <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px' }}>
          <h3>General Settings</h3>

          {/* Creator Wallet */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Creator Wallet Address
            </label>
            <p style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
              Receives fallback commissions when no top referrer is eligible
            </p>
            <input
              type="text"
              value={newCreatorWallet}
              onChange={(e) => setNewCreatorWallet(e.target.value)}
              placeholder="0x..."
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontFamily: 'monospace',
              }}
            />
            <p style={{ fontSize: '11px', color: '#999', marginTop: '5px' }}>
              Current: {creatorWallet.slice(0, 10)}...{creatorWallet.slice(-8)}
            </p>
          </div>

          {/* Top Referrer Threshold */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Top Referrer Threshold
            </label>
            <p style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
              Minimum transactions to qualify as top referrer
            </p>
            <input
              type="number"
              value={newThreshold}
              onChange={(e) => setNewThreshold(parseInt(e.target.value))}
              min="1"
              style={{
                width: '150px',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
              }}
            />
            <span style={{ marginLeft: '10px', color: '#666' }}>transactions</span>
            <p style={{ fontSize: '11px', color: '#999', marginTop: '5px' }}>
              Current: {topReferrerThreshold} transactions
            </p>
          </div>

          <button
            onClick={handleUpdateSettings}
            style={{
              padding: '12px 20px',
              backgroundColor: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
            }}
          >
            💾 Update Settings
          </button>
        </div>
      )}

      {/* TOP REFERRERS TAB */}
      {activeTab === 'topReferrers' && (
        <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px' }}>
          <h3>Manage Top Referrers</h3>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              Wallet Address
            </label>
            <input
              type="text"
              value={topReferrerAddress}
              onChange={(e) => setTopReferrerAddress(e.target.value)}
              placeholder="Enter wallet address to manage"
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontFamily: 'monospace',
                marginBottom: '10px',
              }}
            />

            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <button
                onClick={() => setTopReferrerStatus(true)}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: topReferrerStatus ? '#10b981' : '#e5e7eb',
                  color: topReferrerStatus ? 'white' : '#666',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ✅ Mark as Top Referrer
              </button>
              <button
                onClick={() => setTopReferrerStatus(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: !topReferrerStatus ? '#ef4444' : '#e5e7eb',
                  color: !topReferrerStatus ? 'white' : '#666',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                ❌ Remove from Top Referrers
              </button>
            </div>

            <button
              onClick={handleSetTopReferrer}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#7c3aed',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
              }}
            >
              💾 Save Top Referrer Status
            </button>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '4px', border: '1px solid #e0e0e0' }}>
            <h4>About Top Referrers</h4>
            <ul style={{ fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
              <li>Top referrers receive 10% commissions on all transactions</li>
              <li>Must reach {topReferrerThreshold} transactions to qualify</li>
              <li>Admin can manually mark eligible users</li>
              <li>If no top referrer: commission goes to creator wallet</li>
            </ul>
          </div>
        </div>
      )}

      {/* COMMISSION SETUP TAB */}
      {activeTab === 'commissions' && (
        <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px' }}>
          <h3>Commission Structure</h3>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            Configure commission percentages for each tier (Total must equal 100%)
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
            {/* Direct Referral */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Direct Referral %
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
              <p style={{ fontSize: '11px', color: '#999', marginTop: '5px' }}>
                Default: 20% (paid to sponsor)
              </p>
            </div>

            {/* Binary */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Binary %
              </label>
              <input
                type="number"
                value={binaryPercent}
                onChange={(e) => setBinaryPercent(parseInt(e.target.value))}
                min="0"
                max="100"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                }}
              />
              <p style={{ fontSize: '11px', color: '#999', marginTop: '5px' }}>
                Default: 20% (paid to user)
              </p>
            </div>

            {/* Matrix */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Matrix 5-Level %
              </label>
              <input
                type="number"
                value={matrixPercent}
                onChange={(e) => setMatrixPercent(parseInt(e.target.value))}
                min="0"
                max="100"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                }}
              />
              <p style={{ fontSize: '11px', color: '#999', marginTop: '5px' }}>
                Default: 50% (10% per level)
              </p>
            </div>

            {/* Top Referral */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Top Referral %
              </label>
              <input
                type="number"
                value={topReferralPercent}
                onChange={(e) => setTopReferralPercent(parseInt(e.target.value))}
                min="0"
                max="100"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                }}
              />
              <p style={{ fontSize: '11px', color: '#999', marginTop: '5px' }}>
                Default: 10% (or creator)
              </p>
            </div>
          </div>

          {/* Total */}
          <div
            style={{
              padding: '12px',
              backgroundColor: directPercent + binaryPercent + matrixPercent + topReferralPercent === 100 ? '#d1fae5' : '#fee2e2',
              border: `2px solid ${
                directPercent + binaryPercent + matrixPercent + topReferralPercent === 100 ? '#10b981' : '#ef4444'
              }`,
              borderRadius: '4px',
              marginBottom: '20px',
              fontWeight: 'bold',
            }}
          >
            Total Distribution: {directPercent + binaryPercent + matrixPercent + topReferralPercent}%
            {directPercent + binaryPercent + matrixPercent + topReferralPercent === 100 && ' ✅'}
          </div>

          <button
            onClick={handleUpdateSettings}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
            }}
            disabled={directPercent + binaryPercent + matrixPercent + topReferralPercent !== 100}
          >
            💾 Save Commission Structure
          </button>
        </div>
      )}

      {/* SECURITY TAB */}
      {activeTab === 'security' && (
        <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '8px' }}>
          <h3>Security & Emergency Controls</h3>

          <div
            style={{
              padding: '15px',
              backgroundColor: contractPaused ? '#fee2e2' : '#dbeafe',
              border: `2px solid ${contractPaused ? '#ef4444' : '#3b82f6'}`,
              borderRadius: '4px',
              marginBottom: '20px',
            }}
          >
            <h4>Contract Status</h4>
            <p style={{ fontSize: '14px', marginBottom: '10px' }}>
              {contractPaused ? '🔒 Contract is PAUSED' : '✅ Contract is ACTIVE'}
            </p>
            <button
              onClick={handleTogglePause}
              style={{
                padding: '10px 20px',
                backgroundColor: contractPaused ? '#10b981' : '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              {contractPaused ? '🔓 Unpause Contract' : '🔒 Pause Contract'}
            </button>
          </div>

          <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '4px', border: '1px solid #e0e0e0' }}>
            <h4>Emergency Actions</h4>
            <ul style={{ fontSize: '13px', color: '#666', lineHeight: '1.8' }}>
              <li>
                <strong>Pause Contract</strong> - Stop all commission processing in case of issues
              </li>
              <li>
                <strong>Update Creator Wallet</strong> - Change fallback commission recipient
              </li>
              <li>
                <strong>Manage Top Referrers</strong> - Add/remove top performer status
              </li>
              <li>
                <strong>Adjust Thresholds</strong> - Change top referrer qualification requirements
              </li>
              <li>
                <strong>Modify Commission Rates</strong> - Update distribution percentages
              </li>
            </ul>
          </div>

          <div
            style={{
              marginTop: '20px',
              padding: '15px',
              backgroundColor: '#fef3c7',
              border: '1px solid #f59e0b',
              borderRadius: '4px',
            }}
          >
            <h4>⚠️ Warning</h4>
            <p style={{ fontSize: '12px', color: '#92400e' }}>
              All admin actions are logged and recorded on-chain. Ensure proper authorization before making changes.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
