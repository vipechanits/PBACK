'use client';

import { useState } from 'react';
import {
  generateReferralLinks,
  copyToClipboard,
  getLegName,
  getLegEmoji,
  getShareUrls,
} from '@/lib/referralLinks';

interface ReferralLinksProps {
  userAddress: string;
}

export default function ReferralLinks({ userAddress }: ReferralLinksProps) {
  const [copied, setCopied] = useState<'left' | 'right' | null>(null);
  const links = generateReferralLinks(userAddress);

  const handleCopy = async (leg: 'left' | 'right', url: string) => {
    const success = await copyToClipboard(url);
    if (success) {
      setCopied(leg);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const handleShare = (leg: 'left' | 'right', platform: 'twitter' | 'whatsapp' | 'telegram') => {
    const link = links.find((l) => l.leg === leg);
    if (!link) return;

    const shareUrls = getShareUrls(link);
    window.open(shareUrls[platform], '_blank');
  };

  return (
    <div
      style={{
        maxWidth: '900px',
        margin: '20px auto',
        padding: '20px',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
      }}
    >
      <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        🔗 Your Referral Links
      </h3>

      <p style={{ fontSize: '13px', color: '#666', marginBottom: '15px' }}>
        Share different links for left and right leg positions. People who use your link will be
        placed in the specified leg.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {links.map((link) => (
          <div
            key={link.leg}
            style={{
              backgroundColor: 'white',
              padding: '15px',
              borderRadius: '8px',
              border: `2px solid ${link.leg === 'left' ? '#3b82f6' : '#ef4444'}`,
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '12px',
              }}
            >
              <span style={{ fontSize: '24px' }}>{link.emoji}</span>
              <strong style={{ color: link.leg === 'left' ? '#3b82f6' : '#ef4444' }}>
                {link.label}
              </strong>
            </div>

            {/* Link Display */}
            <div
              style={{
                backgroundColor: '#f0f9ff',
                padding: '10px',
                borderRadius: '4px',
                border: `1px solid ${link.leg === 'left' ? '#bfdbfe' : '#fee2e2'}`,
                marginBottom: '12px',
                fontFamily: 'monospace',
                fontSize: '11px',
                wordBreak: 'break-all',
                color: '#333',
              }}
            >
              {link.url}
            </div>

            {/* Copy Button */}
            <button
              onClick={() => handleCopy(link.leg, link.url)}
              style={{
                width: '100%',
                padding: '10px',
                marginBottom: '10px',
                backgroundColor: copied === link.leg ? '#10b981' : '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '13px',
                transition: 'background-color 0.3s',
              }}
            >
              {copied === link.leg ? '✅ Copied!' : '📋 Copy Link'}
            </button>

            {/* Share Buttons */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '8px',
              }}
            >
              <button
                onClick={() => handleShare(link.leg, 'twitter')}
                style={{
                  padding: '8px',
                  backgroundColor: '#1DA1F2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
                title="Share on Twitter"
              >
                𝕏 Tweet
              </button>

              <button
                onClick={() => handleShare(link.leg, 'whatsapp')}
                style={{
                  padding: '8px',
                  backgroundColor: '#25D366',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
                title="Share on WhatsApp"
              >
                💬 WhatsApp
              </button>

              <button
                onClick={() => handleShare(link.leg, 'telegram')}
                style={{
                  padding: '8px',
                  backgroundColor: '#0088cc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold',
                }}
                title="Share on Telegram"
              >
                📱 Telegram
              </button>
            </div>

            {/* Info Box */}
            <div
              style={{
                marginTop: '12px',
                padding: '10px',
                backgroundColor: link.leg === 'left' ? '#eff6ff' : '#fef2f2',
                borderRadius: '4px',
                fontSize: '11px',
                color: link.leg === 'left' ? '#1e40af' : '#7c2d12',
              }}
            >
              <strong>👥 {link.label}:</strong> Users clicking this link will be placed in your{' '}
              <strong>{link.leg.toUpperCase()}</strong> leg position
            </div>
          </div>
        ))}
      </div>

      {/* Info Section */}
      <div
        style={{
          marginTop: '20px',
          padding: '12px',
          backgroundColor: '#fef3c7',
          borderRadius: '4px',
          border: '1px solid #f59e0b',
          fontSize: '12px',
          color: '#92400e',
        }}
      >
        <strong>ℹ️ How It Works:</strong>
        <ul style={{ margin: '8px 0 0 20px', paddingLeft: 0 }}>
          <li>Share the 👈 LEFT link for people you want in your left leg</li>
          <li>Share the 👉 RIGHT link for people you want in your right leg</li>
          <li>Build your team strategically by directing referrals to specific legs</li>
          <li>Both legs count toward your binary matching requirements</li>
        </ul>
      </div>
    </div>
  );
}
