interface NavigationProps {
  walletConnected: boolean
  onConnect: () => void
}

export default function Navigation({ walletConnected, onConnect }: NavigationProps) {
  return (
    <nav>
      <div className="container">
        <h1>🚀 PBACK DeFi</h1>
        <ul>
          <li><a href="#features">Features</a></li>
          <li><a href="#dashboard">Dashboard</a></li>
          <li>
            <button 
              className="cta-button"
              onClick={onConnect}
              style={{ margin: 0, padding: '0.5rem 1rem', fontSize: '0.9rem' }}
            >
              {walletConnected ? '✓ Connected' : 'Connect Wallet'}
            </button>
          </li>
        </ul>
      </div>
    </nav>
  )
}
