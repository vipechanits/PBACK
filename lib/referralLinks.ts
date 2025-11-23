/**
 * Referral Link Management
 * Generate and manage referral links for both left and right legs
 */

export interface ReferralLink {
  leg: 'left' | 'right';
  url: string;
  label: string;
  emoji: string;
}

export interface ReferralParams {
  referrer: string;
  leg?: 'left' | 'right';
}

/**
 * Get the base URL of the application
 */
export function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    // Browser environment
    return `${window.location.protocol}//${window.location.host}`;
  }
  // Server environment fallback
  return process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:5000';
}

/**
 * Generate referral links for a user (left and right legs)
 */
export function generateReferralLinks(userAddress: string): ReferralLink[] {
  const baseUrl = getBaseUrl();

  return [
    {
      leg: 'left',
      url: `${baseUrl}/register?referrer=${userAddress}&leg=left`,
      label: 'Left Leg Referral',
      emoji: '👈',
    },
    {
      leg: 'right',
      url: `${baseUrl}/register?referrer=${userAddress}&leg=right`,
      label: 'Right Leg Referral',
      emoji: '👉',
    },
  ];
}

/**
 * Parse referral parameters from URL
 */
export function parseReferralParams(): ReferralParams | null {
  if (typeof window === 'undefined') return null;

  const params = new URLSearchParams(window.location.search);
  const referrer = params.get('referrer');
  const leg = params.get('leg') as 'left' | 'right' | null;

  if (!referrer) return null;

  return {
    referrer,
    leg: leg || undefined,
  };
}

/**
 * Format referral link for display
 */
export function formatReferralLink(link: ReferralLink): string {
  return link.url;
}

/**
 * Get short version of referral link (for display)
 */
export function getShortReferralLink(link: ReferralLink): string {
  // Keep last 20 chars
  const url = link.url;
  if (url.length > 60) {
    return url.substring(0, 40) + '...' + url.substring(url.length - 20);
  }
  return url;
}

/**
 * Copy referral link to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator?.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}

/**
 * Get leg indicator emoji
 */
export function getLegEmoji(leg: 'left' | 'right' | 'root'): string {
  switch (leg) {
    case 'left':
      return '👈';
    case 'right':
      return '👉';
    case 'root':
      return '📍';
    default:
      return '❓';
  }
}

/**
 * Get leg display name
 */
export function getLegName(leg: 'left' | 'right' | 'root'): string {
  switch (leg) {
    case 'left':
      return 'Left Leg';
    case 'right':
      return 'Right Leg';
    case 'root':
      return 'Root (No Leg)';
    default:
      return 'Unknown';
  }
}

/**
 * Validate referral URL
 */
export function isValidReferralUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const referrer = urlObj.searchParams.get('referrer');
    const leg = urlObj.searchParams.get('leg');

    if (!referrer) return false;
    if (leg && !['left', 'right'].includes(leg)) return false;

    // Validate referrer is an address
    return /^0x[a-fA-F0-9]{40}$/.test(referrer);
  } catch {
    return false;
  }
}

/**
 * Generate QR code data for referral link (for future QR implementation)
 */
export function getReferralQRData(link: ReferralLink): string {
  return link.url;
}

/**
 * Share referral link (social share URLs)
 */
export function getShareUrls(link: ReferralLink) {
  const text = `Join PBACK! Use my ${link.label} link to earn commissions: ${link.url}`;
  const encodedText = encodeURIComponent(text);

  return {
    twitter: `https://twitter.com/intent/tweet?text=${encodedText}`,
    whatsapp: `https://wa.me/?text=${encodedText}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(link.url)}&text=${encodedText}`,
  };
}
