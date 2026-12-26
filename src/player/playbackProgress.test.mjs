import assert from 'node:assert/strict'
import test from 'node:test'
import {
  getPlaybackPosition,
  savePlaybackPosition,
} from './playbackProgress.ts'

test('persists and restores media playback positions', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const values = new Map()
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
      },
    },
  })

  try {
    savePlaybackPosition('/media/first.mp4', 15, 120)
    assert.equal(getPlaybackPosition('/media/first.mp4'), 15)
    assert.equal(getPlaybackPosition('/media/second.mp3'), 0)

    savePlaybackPosition('/media/first.mp4', 30)
    assert.equal(getPlaybackPosition('/media/first.mp4'), 30)

    values.set(
      'tocae.playback-progress.v1',
      JSON.stringify({ '/media/legacy.mp4': 18 }),
    )
    assert.equal(getPlaybackPosition('/media/legacy.mp4'), 18)

    savePlaybackPosition('/media/first.mp4', 0)
    assert.equal(getPlaybackPosition('/media/first.mp4'), 0)
  } finally {
    if (originalWindow) {
      Object.defineProperty(globalThis, 'window', originalWindow)
    } else {
      delete globalThis.window
    }
  }
})
