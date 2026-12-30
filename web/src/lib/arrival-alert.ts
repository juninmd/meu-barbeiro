const SOUND_PREF_KEY = 'meu-barbeiro:arrival-sound'

export function isArrivalSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const stored = window.localStorage.getItem(SOUND_PREF_KEY)
    return stored === null ? true : stored === 'true'
  } catch {
    return true
  }
}

export function setArrivalSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, String(enabled))
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

interface AudioContextConstructor {
  new (): AudioContext
}

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null
  const win = window as Window & { webkitAudioContext?: AudioContextConstructor }
  return window.AudioContext ?? win.webkitAudioContext ?? null
}

let sharedContext: AudioContext | null = null

/**
 * Toca um aviso sonoro suave de recepção (tríade F5 -> A5 -> C6) via Web Audio API.
 * Não depende de arquivo externo e funciona offline no PWA.
 */
function synthesizeChime(): boolean {
  const Ctor = getAudioContextConstructor()
  if (!Ctor) return false
  try {
    if (!sharedContext || sharedContext.state === 'closed') {
      sharedContext = new Ctor()
    }
    const ctx = sharedContext
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined)
    }

    const now = ctx.currentTime
    const notes: Array<{ freq: number; start: number; duration: number; peak: number }> = [
      { freq: 698.46, start: 0, duration: 0.36, peak: 0.16 },      // F5
      { freq: 880.0, start: 0.14, duration: 0.42, peak: 0.18 },   // A5
      { freq: 1046.5, start: 0.28, duration: 0.62, peak: 0.2 },   // C6
    ]

    for (const note of notes) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(note.freq, now + note.start)

      gain.gain.setValueAtTime(0.0001, now + note.start)
      gain.gain.exponentialRampToValueAtTime(note.peak, now + note.start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + note.start)
      osc.stop(now + note.start + note.duration + 0.04)
    }
    return true
  } catch {
    return false
  }
}

export function playArrivalChime(): boolean {
  if (!isArrivalSoundEnabled()) return false
  return synthesizeChime()
}

export function testArrivalChime(): boolean {
  return synthesizeChime()
}

export function browserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return 'unsupported'
  return Notification.permission
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  try {
    return await Notification.requestPermission()
  } catch {
    return 'denied'
  }
}

export function sendBrowserArrivalNotification(customerName: string, serviceName: string): boolean {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return false
  if (Notification.permission !== 'granted') return false
  try {
    new Notification('Cliente chegou!', {
      body: `${customerName} · ${serviceName} está aguardando no salão.`,
      icon: '/icon-192.png',
      tag: `arrival-${customerName}`,
    })
    return true
  } catch {
    return false
  }
}
