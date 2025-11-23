export default function FeaturesSection() {
  const features = [
    {
      title: '💵 Direct Referral (20%)',
      description: 'Earn 20% commission on all transactions from your direct referrals'
    },
    {
      title: '🎯 Binary Commission (20%)',
      description: '1:1 matching bonus - earn when you have 1 left + 1 right in binary structure'
    },
    {
      title: '🌳 5-Level Matrix (50%)',
      description: 'Passive income from 5 levels: Level 1 (10%), Level 2 (10%), Level 3 (10%), Level 4 (10%), Level 5 (10%)'
    },
    {
      title: '⭐ Top Referral Reward (10%)',
      description: 'Extra 10% bonus for top referrers - reach referral goals to unlock'
    },
    {
      title: '🔢 Minimum 10 USDT',
      description: 'All transactions start from 10 USDT on Polygon Network'
    },
    {
      title: '📊 Real-Time Analytics',
      description: 'Track commissions by type: direct, binary, matrix levels, and top referral rewards'
    }
  ]

  return (
    <div className="features" id="features">
      <h2>Key Features</h2>
      <div className="features-grid">
        {features.map((feature, idx) => (
          <div key={idx} className="feature-card">
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
