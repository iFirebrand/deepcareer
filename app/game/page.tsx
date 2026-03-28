'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

const GAME_DURATION = 25
const GRID_SIZE = 9
const UA_BLUE = '#005BBB'
const UA_YELLOW = '#FFD500'

// Speed schedule: more Putins at end, but long enough for taps to register
const SPEED_SCHEDULE = [
  { from: 20, duration: 1800, maxActive: 1 },
  { from: 15, duration: 1200, maxActive: 2 },
  { from: 10, duration: 750,  maxActive: 3 },
  { from: 5,  duration: 650,  maxActive: 5 },
]

function getSpeed(timeLeft: number) {
  if (timeLeft > 15) return SPEED_SCHEDULE[0]
  if (timeLeft > 10) return SPEED_SCHEDULE[1]
  if (timeLeft > 5)  return SPEED_SCHEDULE[2]
  return SPEED_SCHEDULE[3]
}

// Putin SVG face - normal
function PutinNormal({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg">
      <rect x="45" y="108" width="30" height="22" rx="4" fill="#f5c5a3" />
      <ellipse cx="60" cy="65" rx="48" ry="55" fill="#f5c5a3" />
      <ellipse cx="52" cy="28" rx="12" ry="7" fill="rgba(255,255,255,0.25)" />
      <ellipse cx="12" cy="68" rx="10" ry="13" fill="#f0b090" />
      <ellipse cx="108" cy="68" rx="10" ry="13" fill="#f0b090" />
      <ellipse cx="12" cy="68" rx="6" ry="9" fill="#e8907a" />
      <ellipse cx="108" cy="68" rx="6" ry="9" fill="#e8907a" />
      <path d="M20 52 Q60 15 100 52" stroke="#b8860b" strokeWidth="3" fill="none" opacity="0.5" />
      <rect x="28" y="52" width="24" height="3.5" rx="2" fill="#8B6914" />
      <rect x="68" y="52" width="24" height="3.5" rx="2" fill="#8B6914" />
      <ellipse cx="40" cy="65" rx="10" ry="8" fill="white" />
      <ellipse cx="80" cy="65" rx="10" ry="8" fill="white" />
      <circle cx="42" cy="66" r="5.5" fill="#6b8fa3" />
      <circle cx="82" cy="66" r="5.5" fill="#6b8fa3" />
      <circle cx="43" cy="65" r="2.5" fill="#2a3540" />
      <circle cx="83" cy="65" r="2.5" fill="#2a3540" />
      <circle cx="44" cy="64" r="1.2" fill="white" />
      <circle cx="84" cy="64" r="1.2" fill="white" />
      <ellipse cx="60" cy="80" rx="7" ry="5" fill="#e8a888" />
      <circle cx="56" cy="82" r="3" fill="#d49070" />
      <circle cx="64" cy="82" r="3" fill="#d49070" />
      <path d="M44 97 Q60 101 76 97" stroke="#c0785a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="30" y="118" width="60" height="20" rx="3" fill="#1a1a2e" />
      <polygon points="55,118 65,118 60,130" fill="#8B0000" />
    </svg>
  )
}

// Putin crying face
function PutinCrying({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg">
      <rect x="45" y="108" width="30" height="22" rx="4" fill="#f5c5a3" />
      <ellipse cx="60" cy="65" rx="48" ry="55" fill="#ffb8a0" />
      <ellipse cx="52" cy="28" rx="12" ry="7" fill="rgba(255,255,255,0.25)" />
      <ellipse cx="12" cy="68" rx="10" ry="13" fill="#f0a080" />
      <ellipse cx="108" cy="68" rx="10" ry="13" fill="#f0a080" />
      <ellipse cx="12" cy="68" rx="6" ry="9" fill="#e8806a" />
      <ellipse cx="108" cy="68" rx="6" ry="9" fill="#e8806a" />
      <path d="M20 52 Q60 15 100 52" stroke="#b8860b" strokeWidth="3" fill="none" opacity="0.5" />
      <path d="M28 53 Q40 48 52 53" stroke="#8B6914" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M68 53 Q80 48 92 53" stroke="#8B6914" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <ellipse cx="40" cy="65" rx="10" ry="6" fill="white" />
      <ellipse cx="80" cy="65" rx="10" ry="6" fill="white" />
      <circle cx="42" cy="66" r="5" fill="#6b8fa3" />
      <circle cx="82" cy="66" r="5" fill="#6b8fa3" />
      <circle cx="43" cy="65" r="2" fill="#2a3540" />
      <circle cx="83" cy="65" r="2" fill="#2a3540" />
      <path d="M38 72 Q35 82 33 92" stroke="#88ccff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M43 72 Q41 82 40 92" stroke="#88ccff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M78 72 Q75 82 73 92" stroke="#88ccff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M83 72 Q81 82 80 92" stroke="#88ccff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <ellipse cx="33" cy="95" rx="3" ry="4" fill="#88ccff" />
      <ellipse cx="73" cy="95" rx="3" ry="4" fill="#88ccff" />
      <ellipse cx="60" cy="80" rx="7" ry="5" fill="#e87070" />
      <circle cx="56" cy="82" r="3" fill="#d06060" />
      <circle cx="64" cy="82" r="3" fill="#d06060" />
      <path d="M44 100 Q60 93 76 100" stroke="#c0785a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <ellipse cx="30" cy="40" rx="8" ry="6" fill="#ff6666" opacity="0.7" />
      <ellipse cx="85" cy="35" rx="6" ry="5" fill="#ff6666" opacity="0.6" />
      <rect x="30" y="118" width="60" height="20" rx="3" fill="#1a1a2e" />
      <polygon points="55,118 65,118 60,130" fill="#8B0000" />
    </svg>
  )
}

// Stars burst
function StarBurst() {
  const stars = ['⭐', '💫', '✨', '⭐', '💫']
  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute text-3xl animate-ping"
          style={{
            top: `${20 + Math.random() * 60}%`,
            left: `${10 + Math.random() * 80}%`,
            animationDelay: `${i * 0.1}s`,
            animationDuration: '0.6s',
          }}
        >
          {s}
        </span>
      ))}
    </div>
  )
}

type MoleState = {
  id: number
  visible: boolean
  hit: boolean
  timer: ReturnType<typeof setTimeout> | null
}

type GamePhase = 'start' | 'playing' | 'end'

const END_MESSAGES = [
  'SLAVA UKRAINI! 🇺🇦',
  'UKRAINE WINS! 💪',
  'GLORY TO HEROES! ⚔️',
  'PUTIN WHACKED! 👋',
  'HEROIAM SLAVA! 🇺🇦',
]

export default function WhackPutinGame() {
  const [phase, setPhase] = useState<GamePhase>('start')
  const [initials, setInitials] = useState('')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [moles, setMoles] = useState<MoleState[]>(
    Array.from({ length: GRID_SIZE }, (_, i) => ({
      id: i,
      visible: false,
      hit: false,
      timer: null,
    }))
  )
  const [slapPos, setSlapPos] = useState<{ x: number; y: number } | null>(null)
  const [slapSwing, setSlapSwing] = useState(false)
  const [missFloats, setMissFloats] = useState<{ id: number; x: number; y: number }[]>([])
  const [endMessage] = useState(() => END_MESSAGES[Math.floor(Math.random() * END_MESSAGES.length)])
  const [rank, setRank] = useState<number | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const moleTimers = useRef<(ReturnType<typeof setTimeout> | null)[]>(Array(GRID_SIZE).fill(null))
  const gameActiveRef = useRef(false)
  const scoreRef = useRef(0)
  const lastKeyTouchRef = useRef(0)
  const hitMolesRef = useRef(new Set<number>())

  const hideMole = useCallback((id: number) => {
    setMoles(prev => prev.map(m => m.id === id ? { ...m, visible: false, hit: false } : m))
  }, [])

  const spawnWithSpeed = useCallback((tLeft: number) => {
    if (!gameActiveRef.current) return
    const { duration, maxActive } = getSpeed(tLeft)
    setMoles(prev => {
      const visible = prev.filter(m => m.visible)
      if (visible.length >= maxActive) return prev
      const hidden = prev.filter(m => !m.visible)
      if (hidden.length === 0) return prev
      const pick = hidden[Math.floor(Math.random() * hidden.length)]
      const id = pick.id
      if (moleTimers.current[id]) clearTimeout(moleTimers.current[id]!)
      moleTimers.current[id] = setTimeout(() => {
        if (gameActiveRef.current) hideMole(id)
      }, duration)
      return prev.map(m => m.id === id ? { ...m, visible: true, hit: false } : m)
    })
  }, [hideMole])

  const startGame = () => {
    if (!initials.trim()) return
    setScore(0)
    scoreRef.current = 0
    setTimeLeft(GAME_DURATION)
    setMoles(Array.from({ length: GRID_SIZE }, (_, i) => ({ id: i, visible: false, hit: false, timer: null })))
    gameActiveRef.current = true
    setPhase('playing')
  }

  // Game timer
  useEffect(() => {
    if (phase !== 'playing') return

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          gameActiveRef.current = false
          moleTimers.current.forEach(t => t && clearTimeout(t))
          setMoles(Array.from({ length: GRID_SIZE }, (_, i) => ({ id: i, visible: false, hit: false, timer: null })))
          fetch('/api/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ initials: initials.toUpperCase(), score: scoreRef.current }),
          }).then(r => r.json()).then(() => {
            fetch('/api/scores').then(r => r.json()).then(scores => {
              const idx = scores.findIndex((s: {score: number}) => s.score <= scoreRef.current)
              setRank(idx + 1)
            })
          })
          setPhase('end')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    timerRef.current = interval
    return () => clearInterval(interval)
  }, [phase, initials])

  // Mole spawner — interval tightens in last 5s
  useEffect(() => {
    if (phase !== 'playing') return

    const spawnLoop = () => {
      if (!gameActiveRef.current) return
      setTimeLeft(t => {
        spawnWithSpeed(t)
        return t
      })
    }

    // Spawn interval also speeds up: check every 400ms so we don't miss fast windows
    const interval = setInterval(spawnLoop, 400)
    setTimeout(() => spawnWithSpeed(GAME_DURATION), 200)

    return () => clearInterval(interval)
  }, [phase, spawnWithSpeed])

  const getCoords = (e: React.TouchEvent | React.MouseEvent): { x: number; y: number } => {
    if ('touches' in e) {
      const t = e.touches[0] || e.changedTouches[0]
      return { x: t.clientX, y: t.clientY }
    }
    return { x: (e as React.MouseEvent).clientX, y: (e as React.MouseEvent).clientY }
  }

  const whackMole = (id: number, e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    // Synchronous guard — add immediately so a ghost click sees it
    if (hitMolesRef.current.has(id)) return
    hitMolesRef.current.add(id)
    // Read coords before any async work
    const coords = getCoords(e)
    setMoles(prev => {
      const mole = prev.find(m => m.id === id)
      if (!mole?.visible || mole.hit) {
        hitMolesRef.current.delete(id)
        return prev
      }
      setScore(s => { scoreRef.current = s + 1; return s + 1 })
      setSlapPos(coords)
      setSlapSwing(true)
      setTimeout(() => setSlapSwing(false), 300)
      if (moleTimers.current[id]) clearTimeout(moleTimers.current[id]!)
      moleTimers.current[id] = setTimeout(() => {
        hideMole(id)
        hitMolesRef.current.delete(id)
      }, 600)
      return prev.map(m => m.id === id ? { ...m, hit: true } : m)
    })
  }

  const missHit = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault()
    const coords = getCoords(e)
    setSlapPos(coords)
    setSlapSwing(true)
    setTimeout(() => setSlapSwing(false), 300)
    // Show ❌ float, no point deduction
    const floatId = Date.now()
    setMissFloats(prev => [...prev, { id: floatId, x: coords.x, y: coords.y }])
    setTimeout(() => setMissFloats(prev => prev.filter(f => f.id !== floatId)), 700)
  }

  // Keyboard: timestamp guard prevents ghost click after touchstart on iOS
  const handleKeyTouch = (char: string, e: React.TouchEvent) => {
    e.preventDefault()
    lastKeyTouchRef.current = Date.now()
    applyKey(char)
  }
  const handleKeyClick = (char: string) => {
    if (Date.now() - lastKeyTouchRef.current < 500) return
    applyKey(char)
  }
  const applyKey = (char: string) => {
    if (char === 'DEL') {
      setInitials(prev => prev.slice(0, -1))
    } else if (initials.length < 3) {
      setInitials(prev => (prev + char).toUpperCase())
    }
  }

  if (phase === 'start') {
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-between overflow-hidden select-none"
        style={{ background: `linear-gradient(180deg, ${UA_BLUE} 50%, ${UA_YELLOW} 50%)`, padding: '16px 0 24px' }}
      >
        {/* Title + Putin row */}
        <div className="flex items-center justify-center gap-4 w-full px-4">
          <PutinNormal size={80} />
          <div className="text-center">
            <div style={{ fontSize: 52, fontWeight: 900, color: UA_YELLOW, textShadow: '3px 3px 0 #003a7a', lineHeight: 1, whiteSpace: 'nowrap' }}>
              WHACK-A-PUTIN!
            </div>
            <div style={{ fontSize: 26, color: 'white', fontWeight: 700, textShadow: '2px 2px 0 #333', marginTop: 2 }}>
              👋 Whack him! 🇺🇦
            </div>
          </div>
          <PutinNormal size={80} />
        </div>

        {/* Initials entry */}
        <div className="text-center">
          <div style={{ fontSize: 26, color: UA_BLUE, fontWeight: 800, backgroundColor: UA_YELLOW, padding: '4px 18px', borderRadius: 12, display: 'inline-block' }}>
            ENTER YOUR INITIALS
          </div>
          <div
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: UA_YELLOW,
              textShadow: '3px 3px 0 #003a7a',
              letterSpacing: 18,
              minWidth: 220,
              textAlign: 'center',
              marginTop: 2,
              fontFamily: 'monospace',
            }}
          >
            {initials.padEnd(3, '_')}
          </div>
        </div>

        {/* Keyboard */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 6, width: '94vw', maxWidth: 700 }}>
          {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => (
            <button
              key={c}
              onTouchStart={(e) => handleKeyTouch(c, e)}
              onClick={() => handleKeyClick(c)}
              style={{
                fontSize: 26,
                fontWeight: 800,
                padding: '12px 0',
                borderRadius: 10,
                backgroundColor: UA_BLUE,
                color: UA_YELLOW,
                border: `3px solid ${UA_YELLOW}`,
                cursor: 'pointer',
                touchAction: 'manipulation',
                width: '100%',
              }}
            >
              {c}
            </button>
          ))}
          <button
            onTouchStart={(e) => handleKeyTouch('DEL', e)}
            onClick={() => handleKeyClick('DEL')}
            style={{
              fontSize: 22,
              fontWeight: 800,
              padding: '12px 4px',
              borderRadius: 10,
              backgroundColor: '#cc0000',
              color: 'white',
              border: '3px solid white',
              cursor: 'pointer',
              touchAction: 'manipulation',
              gridColumn: 'span 9',
            }}
          >
            ⌫ DEL
          </button>
        </div>

        {/* Start button */}
        <button
          onTouchStart={(e) => { e.preventDefault(); startGame() }}
          onClick={startGame}
          disabled={!initials.trim()}
          style={{
            fontSize: 48,
            fontWeight: 900,
            padding: '18px 70px',
            borderRadius: 24,
            backgroundColor: initials.trim() ? UA_YELLOW : '#999',
            color: initials.trim() ? UA_BLUE : '#666',
            border: 'none',
            cursor: initials.trim() ? 'pointer' : 'default',
            boxShadow: initials.trim() ? '0 10px 0 #a38500, 0 12px 20px rgba(0,0,0,0.4)' : 'none',
            touchAction: 'manipulation',
            letterSpacing: 2,
          }}
        >
          👋 START! 👋
        </button>
      </div>
    )
  }

  if (phase === 'end') {
    const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '🏅'
    return (
      <div
        className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden select-none"
        style={{ background: `linear-gradient(180deg, ${UA_BLUE} 50%, ${UA_YELLOW} 50%)` }}
      >
        <div style={{ fontSize: 80, marginBottom: 8 }}>🇺🇦 🎉 🇺🇦</div>
        <div style={{ fontSize: 70, fontWeight: 900, color: UA_YELLOW, textShadow: '4px 4px 0 #003a7a', textAlign: 'center', lineHeight: 1.1 }}>
          {endMessage}
        </div>

        <div style={{ fontSize: 40, color: UA_BLUE, fontWeight: 800, backgroundColor: UA_YELLOW, padding: '10px 30px', borderRadius: 16, margin: '20px 0' }}>
          {initials.toUpperCase()} — SCORE: {score}
        </div>

        {rank && (
          <div style={{ fontSize: 50, color: 'white', fontWeight: 800, textShadow: '2px 2px 0 #333' }}>
            {medal} RANK #{rank} on leaderboard!
          </div>
        )}

        <div style={{ fontSize: 28, color: UA_YELLOW, textShadow: '2px 2px 0 #003a7a', margin: '12px 0' }}>
          Putin got whacked {score} {score === 1 ? 'time' : 'times'}! 👋
        </div>

        <div className="flex gap-6 mt-4">
          <button
            onTouchStart={(e) => { e.preventDefault(); setInitials(''); setPhase('start') }}
            onClick={() => { setInitials(''); setPhase('start') }}
            style={{
              fontSize: 40,
              fontWeight: 900,
              padding: '16px 40px',
              borderRadius: 16,
              backgroundColor: UA_YELLOW,
              color: UA_BLUE,
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 8px 0 #a38500, 0 10px 16px rgba(0,0,0,0.4)',
              touchAction: 'manipulation',
            }}
          >
            🔄 PLAY AGAIN
          </button>
        </div>
      </div>
    )
  }

  // Playing phase
  return (
    <div
      className="fixed inset-0 flex flex-col select-none overflow-hidden"
      style={{ background: `linear-gradient(180deg, ${UA_BLUE} 50%, ${UA_YELLOW} 50%)` }}
      onTouchStart={missHit}
      onClick={missHit}
    >
      {/* HUD */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '12px 24px', backgroundColor: 'rgba(0,0,0,0.4)' }}
      >
        <div style={{ fontSize: 48, fontWeight: 900, color: UA_YELLOW, textShadow: '2px 2px 0 #000' }}>
          👋 {score}
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, color: 'white', textShadow: '2px 2px 0 #000' }}>
          {initials.toUpperCase()}
        </div>
        <div style={{
          fontSize: 48,
          fontWeight: 900,
          color: timeLeft <= 5 ? '#ff4444' : UA_YELLOW,
          textShadow: '2px 2px 0 #000',
          animation: timeLeft <= 5 ? 'pulse 0.5s infinite' : 'none',
        }}>
          ⏱ {timeLeft}s
        </div>
      </div>

      {/* Timer bar */}
      <div style={{ height: 12, backgroundColor: 'rgba(0,0,0,0.3)' }}>
        <div
          style={{
            height: '100%',
            width: `${(timeLeft / GAME_DURATION) * 100}%`,
            backgroundColor: timeLeft <= 5 ? '#ff4444' : UA_YELLOW,
            transition: 'width 1s linear, background-color 0.3s',
          }}
        />
      </div>

      {/* Game grid */}
      <div
        className="flex-1 flex items-center justify-center"
        style={{ padding: 16 }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 20,
            width: '100%',
            maxWidth: 700,
            maxHeight: '100%',
          }}
        >
          {moles.map(mole => (
            <div
              key={mole.id}
              style={{
                aspectRatio: '1',
                borderRadius: '50%',
                backgroundColor: 'rgba(0,0,0,0.35)',
                border: `4px solid rgba(255,255,255,0.2)`,
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                overflow: 'hidden',
                position: 'relative',
                boxShadow: 'inset 0 8px 20px rgba(0,0,0,0.5)',
                touchAction: 'manipulation',
                cursor: 'pointer',
              }}
              onTouchStart={(e) => { e.stopPropagation(); if (mole.visible) whackMole(mole.id, e); else missHit(e) }}
              onClick={(e) => { e.stopPropagation(); if (mole.visible) whackMole(mole.id, e); else missHit(e) }}
            >
              {/* Hole dirt — pointerEvents none so it never swallows taps */}
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '35%',
                borderRadius: '0 0 50% 50%',
                backgroundColor: '#5a3a1a',
                zIndex: 2,
                pointerEvents: 'none',
              }} />

              {/* Putin */}
              {mole.visible && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '20%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 1,
                    animation: mole.hit ? 'none' : 'popUp 0.15s ease-out',
                    filter: mole.hit ? 'drop-shadow(0 0 12px rgba(255,100,100,0.9))' : 'none',
                    touchAction: 'manipulation',
                  }}
                >
                  {mole.hit ? <PutinCrying size={110} /> : <PutinNormal size={110} />}
                  {mole.hit && (
                    <div style={{ position: 'absolute', top: -30, left: '50%', transform: 'translateX(-50%)', fontSize: 28, animation: 'floatUp 0.6s ease-out forwards', whiteSpace: 'nowrap' }}>
                      👋 +1
                    </div>
                  )}
                </div>
              )}

              {mole.hit && <StarBurst />}
            </div>
          ))}
        </div>
      </div>

      {/* Miss -1 floats */}
      {missFloats.map(f => (
        <div
          key={f.id}
          style={{
            position: 'fixed',
            left: f.x - 20,
            top: f.y - 20,
            pointerEvents: 'none',
            zIndex: 9998,
            fontSize: 44,
            animation: 'floatUp 0.7s ease-out forwards',
          }}
        >
          ❌
        </div>
      ))}

      {/* Slap cursor */}
      {slapPos && slapSwing && (
        <div
          style={{
            position: 'fixed',
            left: slapPos.x - 30,
            top: slapPos.y - 50,
            pointerEvents: 'none',
            zIndex: 9999,
            fontSize: 64,
            animation: 'slapSwing 0.3s ease-out',
          }}
        >
          👋
        </div>
      )}

      <style>{`
        @keyframes popUp {
          from { transform: translateX(-50%) translateY(60px); }
          to { transform: translateX(-50%) translateY(0); }
        }
        @keyframes floatUp {
          from { opacity: 1; transform: translateX(-50%) translateY(0); }
          to { opacity: 0; transform: translateX(-50%) translateY(-50px); }
        }
        @keyframes slapSwing {
          0% { transform: scale(1.4) rotate(-20deg); }
          50% { transform: scale(0.8) rotate(10deg); }
          100% { transform: scale(1) rotate(-5deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}
