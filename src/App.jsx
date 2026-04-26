import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

function App() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [alarmTime, setAlarmTime] = useState('')
  const [alarmEnabled, setAlarmEnabled] = useState(false)
  const [alarmFiring, setAlarmFiring] = useState(false)
  const audioCtxRef = useRef(null)
  const loopingRef = useRef(false)
  const alarmCheckedRef = useRef(false)

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Stop alarm sound
  const stopAlarmSound = useCallback(() => {
    loopingRef.current = false
  }, [])

  // Play one beep using Web Audio API
  const playBeep = useCallback(() => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioCtxRef.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = 'square'
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      osc.frequency.setValueAtTime(660, ctx.currentTime + 0.2)
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.4)
      gain.gain.setValueAtTime(0.25, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.8)
      osc.onended = () => {
        if (loopingRef.current) {
          setTimeout(playBeep, 400)
        }
      }
    } catch (err) {
      console.error('Audio error:', err)
    }
  }, [])

  // Start/stop looping beep based on alarmFiring
  useEffect(() => {
    if (alarmFiring) {
      loopingRef.current = true
      playBeep()
    } else {
      stopAlarmSound()
    }
  }, [alarmFiring, playBeep, stopAlarmSound])

  // Check if alarm should fire
  useEffect(() => {
    if (!alarmEnabled || !alarmTime || alarmFiring) return

    const [alarmHour, alarmMin] = alarmTime.split(':').map(Number)
    const h = currentTime.getHours()
    const m = currentTime.getMinutes()
    const s = currentTime.getSeconds()

    if (alarmHour === h && alarmMin === m && s === 0) {
      if (!alarmCheckedRef.current) {
        alarmCheckedRef.current = true
        setAlarmFiring(true)
      }
    } else {
      alarmCheckedRef.current = false
    }
  }, [currentTime, alarmEnabled, alarmTime, alarmFiring])

  const handleStopAlarm = () => {
    setAlarmFiring(false)
    setAlarmEnabled(false)
    alarmCheckedRef.current = false
  }

  const handleToggleAlarm = () => {
    if (!alarmTime) return
    const next = !alarmEnabled
    setAlarmEnabled(next)
    if (!next) {
      setAlarmFiring(false)
      alarmCheckedRef.current = false
    }
  }

  const formatTime = (date) => {
    const h = String(date.getHours()).padStart(2, '0')
    const m = String(date.getMinutes()).padStart(2, '0')
    const s = String(date.getSeconds()).padStart(2, '0')
    return { h, m, s }
  }

  const formatDate = (date) => {
    const days = ['日', '月', '火', '水', '木', '金', '土']
    const y = date.getFullYear()
    const mo = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    const day = days[date.getDay()]
    return `${y}年${mo}月${d}日（${day}）`
  }

  const { h, m, s } = formatTime(currentTime)

  return (
    <div className={`app${alarmFiring ? ' firing' : ''}`}>
      <div className="container">
        <h1 className="app-title">⏰ Alarm Clock</h1>

        {/* Digital Clock */}
        <div className="clock-section">
          <div className="clock-display">
            <span className="clock-digits">{h}</span>
            <span className="clock-colon">:</span>
            <span className="clock-digits">{m}</span>
            <span className="clock-colon">:</span>
            <span className="clock-seconds">{s}</span>
          </div>
          <div className="date-display">{formatDate(currentTime)}</div>
        </div>

        {/* Alarm Setting */}
        <div className="alarm-section">
          <label className="alarm-label" htmlFor="alarm-input">
            アラーム時刻を設定
          </label>
          <input
            id="alarm-input"
            type="time"
            className="time-input"
            value={alarmTime}
            onChange={(e) => {
              setAlarmTime(e.target.value)
              setAlarmEnabled(false)
              setAlarmFiring(false)
              alarmCheckedRef.current = false
            }}
          />
          <button
            className={`toggle-btn${alarmEnabled ? ' active' : ''}${!alarmTime ? ' disabled' : ''}`}
            onClick={handleToggleAlarm}
            disabled={!alarmTime}
            aria-label={alarmEnabled ? 'アラームをOFFにする' : 'アラームをONにする'}
          >
            {alarmEnabled ? '🔔 ON' : '🔕 OFF'}
          </button>
        </div>

        {/* Status */}
        {alarmEnabled && !alarmFiring && alarmTime && (
          <div className="status-badge">
            {alarmTime} にアラームが設定されています
          </div>
        )}

        {/* Alarm Firing */}
        {alarmFiring && (
          <div className="alarm-alert">
            <div className="alarm-alert-icon">⏰</div>
            <div className="alarm-alert-text">アラーム！ {alarmTime}</div>
            <button className="stop-btn" onClick={handleStopAlarm}>
              停止
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
