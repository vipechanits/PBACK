interface HeroSectionProps {
  onGetStarted: () => void
}

export default function HeroSection({ onGetStarted }: HeroSectionProps) {
  return (
    <div className="hero">
      <h1>P2P Blockchain Payments</h1>
      <p>Secure, Fast & Decentralized Payment Distribution on Polygon Network</p>
      <button className="cta-button" onClick={onGetStarted}>
        Get Started →
      </button>
    </div>
  )
}
