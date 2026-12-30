// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  isArrivalSoundEnabled,
  playArrivalChime,
  setArrivalSoundEnabled,
  testArrivalChime,
} from './arrival-alert'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('arrival-alert', () => {
  it('defaults arrival sound to enabled and persists preference', () => {
    expect(isArrivalSoundEnabled()).toBe(true)
    setArrivalSoundEnabled(false)
    expect(isArrivalSoundEnabled()).toBe(false)
    setArrivalSoundEnabled(true)
    expect(isArrivalSoundEnabled()).toBe(true)
  })

  it('returns false safely when AudioContext is unavailable', () => {
    const original = window.AudioContext
    Object.defineProperty(window, 'AudioContext', { value: undefined, configurable: true })
    expect(testArrivalChime()).toBe(false)
    expect(playArrivalChime()).toBe(false)
    Object.defineProperty(window, 'AudioContext', { value: original, configurable: true })
  })

  it('does not play arrival chime when muted', () => {
    setArrivalSoundEnabled(false)
    expect(playArrivalChime()).toBe(false)
  })

  it('synthesizes a 3-note chime when AudioContext is available', () => {
    const start = vi.fn()
    const stop = vi.fn()
    const connect = vi.fn()
    const setValueAtTime = vi.fn()
    const exponentialRampToValueAtTime = vi.fn()

    class MockAudioContext {
      state = 'running'
      currentTime = 0
      destination = {}
      resume = vi.fn().mockResolvedValue(undefined)
      createOscillator() {
        return {
          type: 'sine',
          frequency: { setValueAtTime },
          connect,
          start,
          stop,
        }
      }
      createGain() {
        return {
          gain: { setValueAtTime, exponentialRampToValueAtTime },
          connect,
        }
      }
    }

    Object.defineProperty(window, 'AudioContext', { value: MockAudioContext, configurable: true })
    setArrivalSoundEnabled(true)
    expect(playArrivalChime()).toBe(true)
    expect(start).toHaveBeenCalledTimes(3)
    expect(stop).toHaveBeenCalledTimes(3)
  })
})
