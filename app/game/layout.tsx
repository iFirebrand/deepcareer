import type { Metadata, Viewport } from 'next'

export const metadata: Metadata = {
  title: 'Whack-A-Putin! 🔨🇺🇦',
  description: 'Whack Putin with your hammer! Ukrainian patriotic arcade game.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
      {children}
    </div>
  )
}
