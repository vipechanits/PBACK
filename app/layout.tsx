import './globals.css'

export const metadata = {
  title: 'PBACK - Polygon DeFi',
  description: 'P2P Blockchain Payment & Distribution Platform',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
