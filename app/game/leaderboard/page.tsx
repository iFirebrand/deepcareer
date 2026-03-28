'use client'

import { useEffect, useState, useCallback } from 'react'

const UA_BLUE = '#005BBB'
const UA_YELLOW = '#FFD500'

type Score = {
  id: string
  initials: string
  score: number
  created_at: string
}

const MEDALS = ['🥇', '🥈', '🥉']
const CROWN_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32']

function PutinTiny() {
  return (
    <svg width="60" height="65" viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg">
      <rect x="45" y="108" width="30" height="22" rx="4" fill="#f5c5a3" />
      <ellipse cx="60" cy="65" rx="48" ry="55" fill="#f5c5a3" />
      <ellipse cx="12" cy="68" rx="10" ry="13" fill="#f0b090" />
      <ellipse cx="108" cy="68" rx="10" ry="13" fill="#f0b090" />
      <ellipse cx="12" cy="68" rx="6" ry="9" fill="#e8907a" />
      <ellipse cx="108" cy="68" rx="6" ry="9" fill="#e8907a" />
      <rect x="28" y="52" width="24" height="3.5" rx="2" fill="#8B6914" />
      <rect x="68" y="52" width="24" height="3.5" rx="2" fill="#8B6914" />
      <ellipse cx="40" cy="65" rx="10" ry="8" fill="white" />
      <ellipse cx="80" cy="65" rx="10" ry="8" fill="white" />
      <circle cx="42" cy="66" r="5.5" fill="#6b8fa3" />
      <circle cx="82" cy="66" r="5.5" fill="#6b8fa3" />
      <circle cx="43" cy="65" r="2.5" fill="#2a3540" />
      <circle cx="83" cy="65" r="2.5" fill="#2a3540" />
      <ellipse cx="60" cy="80" rx="7" ry="5" fill="#e8a888" />
      <circle cx="56" cy="82" r="3" fill="#d49070" />
      <circle cx="64" cy="82" r="3" fill="#d49070" />
      <path d="M44 97 Q60 101 76 97" stroke="#c0785a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="30" y="118" width="60" height="20" rx="3" fill="#1a1a2e" />
      <polygon points="55,118 65,118 60,130" fill="#8B0000" />
    </svg>
  )
}

export default function LeaderboardPage() {
  const [scores, setScores] = useState<Score[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const [flash, setFlash] = useState(false)

  const fetchScores = useCallback(async () => {
    try {
      const res = await fetch('/api/scores', { cache: 'no-store' })
      const data = await res.json()
      setScores(prev => {
        const hasNew = JSON.stringify(data) !== JSON.stringify(prev)
        if (hasNew && prev.length > 0) setFlash(true)
        return data
      })
      setLastUpdated(new Date())
    } catch (e) {
      console.error(e)
    }
  }, [])

  useEffect(() => {
    fetchScores()
    const interval = setInterval(fetchScores, 3000)
    return () => clearInterval(interval)
  }, [fetchScores])

  useEffect(() => {
    if (flash) {
      const t = setTimeout(() => setFlash(false), 1000)
      return () => clearTimeout(t)
    }
  }, [flash])

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden select-none"
      style={{ background: `linear-gradient(180deg, ${UA_BLUE} 50%, ${UA_YELLOW} 50%)` }}
    >
      {/* Header */}
      <div style={{ backgroundColor: 'rgba(0,0,0,0.45)', padding: '20px 30px', textAlign: 'center' }}>
        <div style={{ fontSize: 72, fontWeight: 900, color: UA_YELLOW, textShadow: '4px 4px 0 #003a7a', lineHeight: 1 }}>
          LEADERBOARD
        </div>
        <div style={{ fontSize: 32, color: 'white', fontWeight: 700, marginTop: 4 }}>
          WHACK-A-PUTIN CHAMPIONS 🇺🇦
        </div>
      </div>

      {/* Scores */}
      <div className="flex-1 overflow-y-auto" style={{ padding: '16px 24px' }}>
        {scores.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: 60 }}>
            <div style={{ fontSize: 48, color: 'white', fontWeight: 700 }}>No scores yet!</div>
            <div style={{ fontSize: 32, color: UA_YELLOW, marginTop: 16 }}>Be the first to whack Putin! 🤪</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 760, margin: '0 auto' }}>
            {scores.slice(0, 15).map((s, i) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  padding: '16px 24px',
                  borderRadius: 20,
                  backgroundColor: i === 0
                    ? 'rgba(255, 215, 0, 0.25)'
                    : i === 1
                    ? 'rgba(192,192,192,0.2)'
                    : i === 2
                    ? 'rgba(205,127,50,0.2)'
                    : 'rgba(255,255,255,0.12)',
                  border: `3px solid ${i < 3 ? CROWN_COLORS[i] : 'rgba(255,255,255,0.25)'}`,
                  boxShadow: flash && i === 0 ? '0 0 30px rgba(255,215,0,0.8)' : 'none',
                  transition: 'box-shadow 0.3s',
                }}
              >
                {/* Rank */}
                <div style={{ fontSize: i < 3 ? 52 : 40, minWidth: 60, textAlign: 'center' }}>
                  {i < 3 ? MEDALS[i] : `#${i + 1}`}
                </div>

                {/* Putin icon for top 3 */}
                {i < 3 && (
                  <div style={{ opacity: 0.8 }}>
                    <PutinTiny />
                  </div>
                )}

                {/* Initials */}
                <div style={{
                  fontSize: i === 0 ? 72 : i < 3 ? 64 : 56,
                  fontWeight: 900,
                  color: i < 3 ? CROWN_COLORS[i] : 'white',
                  fontFamily: 'monospace',
                  textShadow: `2px 2px 0 rgba(0,0,0,0.5)`,
                  flex: 1,
                  letterSpacing: 8,
                }}>
                  {s.initials}
                </div>

                {/* Score */}
                <div style={{
                  fontSize: i === 0 ? 72 : i < 3 ? 64 : 56,
                  fontWeight: 900,
                  color: UA_YELLOW,
                  textShadow: '2px 2px 0 rgba(0,0,0,0.5)',
                  minWidth: 120,
                  textAlign: 'right',
                }}>
                  {s.score}
                  <span style={{ fontSize: 28, color: 'rgba(255,255,255,0.7)', marginLeft: 6 }}>pts</span>
                </div>

                {/* Hammer icon */}
                <div style={{ fontSize: i === 0 ? 44 : 36 }}>🤪</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        backgroundColor: 'rgba(0,0,0,0.4)',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <div style={{ fontSize: 24, color: UA_YELLOW, fontWeight: 700 }}>
            🇺🇦 SLAVA UKRAINI!
          </div>
          <div style={{ fontSize: 20, color: '#000', fontWeight: 800, backgroundColor: UA_YELLOW, padding: '2px 8px', borderRadius: 6 }}>
            PLAY GAME BELOW
          </div>
        </div>
        <div style={{ fontSize: 20, color: 'rgba(255,255,255,0.6)' }}>
          Live Updates · {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
        </div>
        <div style={{ fontSize: 24, color: UA_YELLOW, fontWeight: 700 }}>
          HEROIAM SLAVA! ⚔️
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  )
}
